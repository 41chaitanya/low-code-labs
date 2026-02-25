import Editor from '@monaco-editor/react';

export default function CodeEditorPanel({ code, onChange, hidePanelHeader }) {
    return (
        <>
            {!hidePanelHeader && (
                <div className="panel-header">
                    <span className="panel-header-title">☕ Generated Java Code</span>
                    <div className="panel-dot" title="Live sync active" />
                </div>
            )}
            <div className="editor-wrapper">
                <Editor
                    height="100%"
                    defaultLanguage="java"
                    value={code}
                    onChange={(val) => onChange(val || '')}
                    theme="vs-dark"
                    options={{
                        fontSize: 13,
                        lineHeight: 1.6,
                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        wordWrap: 'on',
                        renderLineHighlight: 'gutter',
                        padding: { top: 12, bottom: 12 },
                        smoothScrolling: true,
                        cursorBlinking: 'smooth',
                        automaticLayout: true,
                    }}
                />
            </div>
        </>
    );
}
