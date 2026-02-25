/**
 * Updated Console.jsx — supports multi-file run + entry point selector
 */
import { useState, useMemo } from 'react';
import axios from 'axios';

// Reads VITE_API_URL env var at build time; falls back to localhost for local dev
const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';


export default function Console({ output, setOutput, getRunPayload }) {
    const [loading, setLoading] = useState(false);
    const [isError, setIsError] = useState(false);
    const [entryClass, setEntryClass] = useState('');

    // Get current runnable classes from payload
    const { runnableClasses = [] } = useMemo(() => {
        try { return getRunPayload(); } catch { return {}; }
    }, [getRunPayload]);

    // Auto-select first runnable class if none selected or selected no longer exists
    const resolvedEntry = runnableClasses.find(c => c.name === entryClass)?.name
        || runnableClasses[0]?.name
        || '';

    const run = async () => {
        const { files = [], runnableClasses: runnable = [] } = getRunPayload();

        if (!files.length) {
            setOutput('⚠️  Canvas is empty. Drop a 📦 Class and build your program first.');
            setIsError(true);
            return;
        }

        const entry = resolvedEntry;
        if (!entry) {
            setOutput('⚠️  No class with a main() method found.\nAdd a ⚡ Main Method inside a Class first.');
            setIsError(true);
            return;
        }

        setLoading(true);
        setIsError(false);
        setOutput(`⏳  Compiling ${files.length} file(s) and running ${entry}.java...`);

        try {
            const { data } = await axios.post(`${API}/run`, { files, entryClass: entry }, {
                headers: { 'Content-Type': 'application/json' },
                timeout: 25000,
            });
            const result = data.output || '(no output)';
            const hasErr = /error|exception/i.test(result);
            setIsError(hasErr);
            setOutput(result);
        } catch (err) {
            setIsError(true);
            if (err.code === 'ERR_NETWORK' || err.code === 'ECONNREFUSED') {
                setOutput('❌  Cannot connect to backend.\n\n  cd low-code-backend\n  node server.js');
            } else {
                setOutput(`❌  ${err.response?.data?.error || err.message}`);
            }
        } finally {
            setLoading(false);
        }
    };

    const generateAll = async () => {
        const { files = [] } = getRunPayload();
        if (!files.length) { setOutput('⚠️  Nothing to generate.'); return; }
        setOutput(files.map(f => `// ── ${f.name} ──\n${f.code}`).join('\n\n'));
        setIsError(false);
    };

    return (
        <div className="console-container">
            <div className="console-header">
                <span className="console-title">▶ Console Output</span>

                {/* Entry point selector */}
                {runnableClasses.length > 0 && (
                    <div className="entry-selector">
                        <span className="entry-label">Run:</span>
                        <select
                            className="entry-select"
                            value={resolvedEntry}
                            onChange={e => setEntryClass(e.target.value)}
                        >
                            {runnableClasses.map(cls => (
                                <option key={cls.id} value={cls.name}>{cls.name}.java</option>
                            ))}
                        </select>
                    </div>
                )}

                <button className="clear-btn" onClick={() => { setOutput(''); setIsError(false); }}>Clear</button>
                <button className="clear-btn" onClick={generateAll} title="Show all generated code">All Files</button>
                <button
                    className={`run-btn${loading ? ' loading' : ''}`}
                    onClick={run}
                    disabled={loading}
                >
                    {loading ? '⏳ Running...' : '▶ Run'}
                </button>
            </div>

            <pre className={`console-output${isError ? ' error' : output ? '' : ' idle'}`}>
                {output || (
                    <span>
                        <span className="console-prompt">$</span>
                        {' '}Drop a <strong>Class</strong> → add <strong>Main</strong> → click <strong>▶ Run</strong>
                    </span>
                )}
            </pre>
        </div>
    );
}
