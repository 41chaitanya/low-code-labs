const COMPONENTS = [
    {
        group: 'Structure',
        items: [
            { type: 'class', icon: '📦', name: 'Class', desc: 'Root Java class' },
            { type: 'main', icon: '⚡', name: 'Main Method', desc: 'Entry point (inside class)' },
            { type: 'method', icon: '🔧', name: 'Method', desc: 'Custom method (inside class)' },
        ],
    },
    {
        group: 'Statements',
        items: [
            { type: 'variable', icon: '📝', name: 'Variable', desc: 'Declare a variable' },
            { type: 'print', icon: '🖨', name: 'Print', desc: 'System.out.println' },
        ],
    },
    {
        group: 'Control Flow',
        items: [
            { type: 'if', icon: '❓', name: 'If / Else', desc: 'Conditional block' },
            { type: 'for', icon: '🔄', name: 'For Loop', desc: 'Iteration block' },
        ],
    },
];

const HINT = {
    class: 'Drop at root canvas',
    main: 'Drop inside Class',
    method: 'Drop inside Class',
    variable: 'Drop inside method/if/for',
    print: 'Drop inside method/if/for',
    if: 'Drop inside method/if/for',
    for: 'Drop inside method/if/for',
};

export default function Palette() {
    const onDragStart = (e, type) => {
        // Store on window so DropZone can validate during dragover
        window.__drag = { type, source: 'palette', id: null };
        e.dataTransfer.effectAllowed = 'copy';
        e.dataTransfer.setData('source', 'palette');
        e.dataTransfer.setData('nodeType', type);
        e.dataTransfer.setData('nodeId', '');
        e.dataTransfer.setData('text/plain', type);
    };
    const onDragEnd = () => { window.__drag = null; };

    return (
        <aside className="palette">
            <div className="palette-header">
                <span>🧩</span> Components
            </div>
            {COMPONENTS.map(group => (
                <div key={group.group} className="palette-section">
                    <div className="palette-section-title">{group.group}</div>
                    {group.items.map(item => (
                        <div
                            key={item.type}
                            className="palette-item"
                            draggable
                            onDragStart={e => onDragStart(e, item.type)}
                            onDragEnd={onDragEnd}
                            title={HINT[item.type]}
                        >
                            <span className="palette-icon">{item.icon}</span>
                            <div className="palette-info">
                                <div className="palette-name">{item.name}</div>
                                <div className="palette-desc">{HINT[item.type]}</div>
                            </div>
                        </div>
                    ))}
                </div>
            ))}

            {/* Quick-reference rules */}
            <div className="palette-rules">
                <div className="palette-rules-title">📋 Nesting Rules</div>
                <div className="rule-row"><span className="rule-icon">📦</span><span>← only at root</span></div>
                <div className="rule-row"><span className="rule-icon">⚡🔧</span><span>← inside class</span></div>
                <div className="rule-row"><span className="rule-icon">📝🖨❓🔄</span><span>← inside method</span></div>
                <div className="rule-row"><span className="rule-icon">❓🔄</span><span>← nestable</span></div>
            </div>
        </aside>
    );
}
