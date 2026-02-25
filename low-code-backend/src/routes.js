const express = require('express');
const router = express.Router();
const { generate } = require('./codeGenerator');
const { runJava, runJavaMulti } = require('./javaRunner');

// POST /generate — AST → Java source code (legacy single-class)
router.post('/generate', (req, res) => {
    try {
        const ast = req.body;
        if (!ast || !ast.type) {
            return res.status(400).json({ error: 'Invalid AST: missing root node' });
        }
        const code = generate(ast);
        return res.json({ code });
    } catch (err) {
        console.error('[/generate]', err);
        return res.status(500).json({ error: err.message });
    }
});

/**
 * POST /run
 *
 * Supports two payload shapes:
 *
 * Shape A — Multi-file (Phase 2):
 *   { files: [{name, code}], entryClass: "ClassName" }
 *
 * Shape B — Legacy single AST:
 *   { type, name, children, ... }  (backwards-compatible)
 */
router.post('/run', (req, res) => {
    try {
        const body = req.body;

        // ── Shape A: multi-file ────────────────────────────────────────
        if (Array.isArray(body.files) && body.files.length > 0) {
            const { files, entryClass } = body;

            if (!entryClass) {
                return res.status(400).json({ error: 'entryClass is required for multi-file run' });
            }

            // Validate files
            for (const f of files) {
                if (!f.name || !f.code) {
                    return res.status(400).json({ error: `Each file must have a 'name' and 'code'` });
                }
            }

            console.log(`[/run] Multi-file: ${files.map(f => f.name).join(', ')} → entry: ${entryClass}`);
            const output = runJavaMulti(files, entryClass);
            return res.json({ output, files: files.map(f => f.name) });
        }

        // ── Shape B: legacy single AST ─────────────────────────────────
        if (body.type) {
            const code = generate(body);
            const className = body.name || 'Untitled';
            console.log(`[/run] Legacy AST → ${className}.java`);
            const output = runJava(code, className);
            return res.json({ output, code });
        }

        return res.status(400).json({ error: 'Invalid request: provide {files, entryClass} or an AST object' });

    } catch (err) {
        console.error('[/run]', err);
        return res.status(500).json({ error: err.message });
    }
});

module.exports = router;
