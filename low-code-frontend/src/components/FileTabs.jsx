/**
 * FileTabs.jsx
 * File tab bar above the Monaco editor.
 * One tab per class in the active workspace. Clicking switches the active file.
 */
export default function FileTabs({ classes, activeClassId, onSwitch }) {
    if (!classes || classes.length === 0) {
        return (
            <div className="file-tabs-bar file-tabs-empty">
                <span className="file-tabs-hint">No files yet — drop a Class on the canvas</span>
            </div>
        );
    }

    return (
        <div className="file-tabs-bar">
            {classes.map(cls => {
                const fileName = `${cls.name || 'Untitled'}.java`;
                const isActive = cls.id === activeClassId;
                const hasMain = (cls.children || []).some(c => c.type === 'main');

                return (
                    <div
                        key={cls.id}
                        className={`file-tab ${isActive ? 'file-tab-active' : ''}`}
                        onClick={() => onSwitch(cls.id)}
                        title={fileName}
                    >
                        <span className="file-tab-lang">☕</span>
                        <span className="file-tab-name">{fileName}</span>
                        {hasMain && <span className="file-tab-main-badge" title="Has main()">▶</span>}
                    </div>
                );
            })}
        </div>
    );
}
