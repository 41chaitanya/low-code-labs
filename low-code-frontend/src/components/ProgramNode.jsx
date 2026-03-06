/**
 * ProgramNode.jsx
 * Recursive component that renders any AST node as either:
 *   - A Container Node (class / main / method / if / for): a coloured box with a drop zone inside
 *   - A Leaf Node     (variable / print):                  a compact draggable row
 *
 * Reads tree handlers via ProgramContext.
 * Sets window.__drag on dragStart so DropZone can validate during dragover.
 */
import DropZone from './DropZone';
import { useProgram } from '../context/ProgramContext';
import { CONTAINER_TYPES } from '../utils/validation';

/* ── meta per type ─────────────────────────────────────────────────────── */
const META = {
    class: { icon: '📦', label: 'Class' },
    main: { icon: '⚡', label: 'Main Method' },
    method: { icon: '🔧', label: 'Method' },
    if: { icon: '❓', label: 'If / Else' },
    for: { icon: '🔄', label: 'For Loop' },
    variable: { icon: '📝', label: 'Variable' },
    print: { icon: '🖨', label: 'Print' },
};

/* ── helper: inline editable field ─────────────────────────────────────── */
function Field({ label, value, onChange, placeholder, width = 120 }) {
    return (
        <div className="pn-field">
            {label && <span className="pn-field-label">{label}</span>}
            <input
                className="pn-input"
                value={value || ''}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                style={{ width }}
                onClick={e => e.stopPropagation()}
            />
        </div>
    );
}

/* ── helper: inline select ──────────────────────────────────────────────── */
function TypeSelect({ value, onChange }) {
    return (
        <select className="pn-input pn-select" value={value || 'int'} onChange={e => onChange(e.target.value)} onClick={e => e.stopPropagation()}>
            {['int', 'double', 'String', 'boolean', 'long', 'char'].map(t => <option key={t}>{t}</option>)}
        </select>
    );
}

/* ── Leaf node renderer ──────────────────────────────────────────────────── */
function LeafNode({ node }) {
    const { updateNode, deleteNode } = useProgram();
    const meta = META[node.type] || { icon: '?', label: node.type };
    const upd = (field) => (val) => updateNode(node.id, { [field]: val });

    const handleDragStart = (e) => {
        e.stopPropagation();
        window.__drag = { type: node.type, source: 'canvas', id: node.id };
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('source', 'canvas');
        e.dataTransfer.setData('nodeType', node.type);
        e.dataTransfer.setData('nodeId', node.id);
        e.dataTransfer.setData('text/plain', node.id);
    };
    const handleDragEnd = () => { window.__drag = null; };

    return (
        <div
            className={`leaf-node leaf-${node.type}`}
            draggable
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <span className="leaf-icon">{meta.icon}</span>
            <span className="leaf-label">{meta.label}</span>

            <div className="leaf-fields">
                {node.type === 'print' && (
                    <Field value={node.value} onChange={upd('value')} placeholder='"Hello World"' width={180} />
                )}
                {node.type === 'variable' && (
                    <>
                        <TypeSelect value={node.datatype} onChange={upd('datatype')} />
                        <Field value={node.name} onChange={upd('name')} placeholder="name" width={80} />
                        <span className="kw">=</span>
                        <Field value={node.value} onChange={upd('value')} placeholder="value" width={80} />
                    </>
                )}
            </div>

            <button className="pn-delete" title="Delete" onClick={() => deleteNode(node.id)}>✕</button>
        </div>
    );
}

/* ── Container node renderer ─────────────────────────────────────────────── */
function ContainerNode({ node, depth }) {
    const {
        updateNode,
        deleteNode,
        onValidDrop,
        addElseIf,
        addElse,
        updateElseIf,
        deleteElseIf,
        deleteElse,
    } = useProgram();

    const meta = META[node.type] || { icon: '?', label: node.type };
    const upd = (field) => (val) => updateNode(node.id, { [field]: val });

    const handleDragStart = (e) => {
        e.stopPropagation();
        window.__drag = { type: node.type, source: 'canvas', id: node.id };
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('source', 'canvas');
        e.dataTransfer.setData('nodeType', node.type);
        e.dataTransfer.setData('nodeId', node.id);
        e.dataTransfer.setData('text/plain', node.id);
    };
    const handleDragEnd = () => { window.__drag = null; };

    const isEmpty = !node.children || node.children.length === 0;

    return (
        <div
            className={`container-node cnode-${node.type}`}
            draggable
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            {/* ── Header ───────────────────────── */}
            <div className={`cnode-header cnh-${node.type}`}>
                <span className="cnode-icon">{meta.icon}</span>
                <span className="cnode-type-label">{meta.label}</span>

                {(node.type === 'class' || node.type === 'method') && (
                    <Field
                        value={node.name}
                        onChange={upd('name')}
                        placeholder={node.type === 'class' ? 'ClassName' : 'methodName'}
                        width={130}
                    />
                )}

                {node.type === 'if' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="kw">if</span>
                        <span className="kw-paren">(</span>
                        <Field
                            value={node.condition}
                            onChange={upd('condition')}
                            placeholder="condition"
                            width={120}
                        />
                        <span className="kw-paren">)</span>

                        <button onClick={() => addElseIf(node.id)}>+ else if</button>
                        {!node.elseChildren && (
                            <button onClick={() => addElse(node.id)}>+ else</button>
                        )}
                    </div>
                )}

                {node.type === 'for' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span className="kw">for</span>
                        <span className="kw-paren">(</span>
                        <Field value={node.init} onChange={upd('init')} placeholder="int i=0" width={85} />
                        <span className="kw-sep">;</span>
                        <Field value={node.condition} onChange={upd('condition')} placeholder="i<10" width={65} />
                        <span className="kw-sep">;</span>
                        <Field value={node.update} onChange={upd('update')} placeholder="i++" width={50} />
                        <span className="kw-paren">)</span>
                    </div>
                )}

                <div style={{ flex: 1 }} />
                <span className="cnode-brace">{'{'}</span>
                <button className="pn-delete" onClick={() => deleteNode(node.id)}>✕</button>
            </div>

            {/* ── IF BODY ───────────────────────── */}
            <DropZone
                containerId={node.id}
                containerType={node.type}
                onValidDrop={onValidDrop}
                isEmpty={isEmpty}
            >
                {(node.children || []).map(child => (
                    <ProgramNode key={child.id} node={child} depth={depth + 1} />
                ))}
            </DropZone>

            {/* ── ELSE IF BLOCKS ────────────────── */}
            {node.type === 'if' && node.elseIf?.map((elif, idx) => (
                <div key={idx} className="elif-block">
                    <div className="cnode-header">
                        <span className="kw">else if</span>
                        <span className="kw-paren">(</span>
                        <Field
                            value={elif.condition}
                            onChange={val => updateElseIf(node.id, idx, { condition: val })}
                            placeholder="condition"
                            width={120}
                        />
                        <span className="kw-paren">)</span>
                        <span className="cnode-brace">{'{'}</span>
                        <button className="pn-delete" title="Delete else if" onClick={() => deleteElseIf(node.id, idx)}>✕</button>
                    </div>

                    <DropZone
                        containerId={`${node.id}-elif-${idx}`}
                        containerType="if"
                        onValidDrop={onValidDrop}
                        isEmpty={!elif.children.length}
                    >
                        {elif.children.map(child => (
                            <ProgramNode key={child.id} node={child} depth={depth + 1} />
                        ))}
                    </DropZone>

                    <div className="cnode-footer">{'}'}</div>
                </div>
            ))}

            {/* ── ELSE BLOCK ────────────────────── */}
            {node.type === 'if' && node.elseChildren && (
                <div className="else-block">
                    <div className="cnode-header">
                        <span className="kw">else</span>
                        <span className="cnode-brace">{'{'}</span>
                        <button className="pn-delete" title="Delete else" onClick={() => deleteElse(node.id)}>✕</button>
                    </div>

                    <DropZone
                        containerId={`${node.id}-else`}
                        containerType="if"
                        onValidDrop={onValidDrop}
                        isEmpty={!node.elseChildren.length}
                    >
                        {node.elseChildren.map(child => (
                            <ProgramNode key={child.id} node={child} depth={depth + 1} />
                        ))}
                    </DropZone>

                    <div className="cnode-footer">{'}'}</div>
                </div>
            )}

            <div className={`cnode-footer cnh-${node.type}`}>{'}'}</div>
        </div>
    );
}

/* ── Exports ─────────────────────────────────────────────────────────────── */
export default function ProgramNode({ node, depth = 0 }) {
    if (CONTAINER_TYPES.has(node.type)) {
        return <ContainerNode node={node} depth={depth} />;
    }
    return <LeafNode node={node} />;
}
