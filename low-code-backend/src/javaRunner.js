/**
 * javaRunner.js
 * Supports both single-file (legacy) and multi-file (Phase 2) compilation/run.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { randomUUID } = require('crypto');

/**
 * Single-file run (legacy — kept for backwards compat)
 */
function runJava(javaSource, className = 'Untitled') {
    return runJavaMulti([{ name: `${className}.java`, code: javaSource }], className);
}

/**
 * Multi-file run — write all files, compile all, run entry class.
 * @param {Array<{name: string, code: string}>} files
 * @param {string} entryClass  - Class name (without .java) to run
 */
function runJavaMulti(files, entryClass) {
    const tmpDir = path.join(os.tmpdir(), `lcl_${randomUUID()}`);
    fs.mkdirSync(tmpDir, { recursive: true });

    try {
        // Write all source files
        for (const file of files) {
            const fileName = file.name.endsWith('.java') ? file.name : `${file.name}.java`;
            fs.writeFileSync(path.join(tmpDir, fileName), file.code, 'utf-8');
        }

        // Build javac command with all .java files
        const javaFiles = files
            .map(f => `"${path.join(tmpDir, f.name.endsWith('.java') ? f.name : f.name + '.java')}"`)
            .join(' ');

        // Compile
        try {
            execSync(`javac ${javaFiles}`, {
                cwd: tmpDir,
                timeout: 15000,
                encoding: 'utf-8',
                stdio: ['pipe', 'pipe', 'pipe'],
            });
        } catch (compileErr) {
            const msg = (compileErr.stderr || compileErr.stdout || compileErr.message || '').toString();
            // Strip absolute temp dir paths from error messages for readability
            return `Compilation Error:\n${msg.replaceAll(tmpDir + path.sep, '').replaceAll(tmpDir + '/', '')}`;
        }

        // Run entry class
        try {
            const result = execSync(`java -cp "${tmpDir}" ${entryClass}`, {
                cwd: tmpDir,
                timeout: 10000,
                encoding: 'utf-8',
                stdio: ['pipe', 'pipe', 'pipe'],
            });
            return (result || '').trim() || '(no output)';
        } catch (runErr) {
            const msg = (runErr.stderr || runErr.stdout || runErr.message || '').toString();
            return `Runtime Error:\n${msg}`;
        }
    } finally {
        try {
            fs.rmSync(tmpDir, { recursive: true, force: true });
        } catch (_) { /* ignore cleanup errors */ }
    }
}

module.exports = { runJava, runJavaMulti };
