/**
 * WorkspaceTabs.jsx
 * IDE-style tab bar above the playground. Each tab = one independent workspace.
 */
import { useState } from 'react';

export default function WorkspaceTabs({ workspaces, activeId, onSwitch, onAdd, onClose, onRename }) {
    const [editingId, setEditingId] = useState(null);
    const [editValue, setEditValue] = useState('');

    const startRename = (ws, e) => {
        e.stopPropagation();
        setEditingId(ws.id);
        setEditValue(ws.name);
    };

    const commitRename = (wsId) => {
        if (editValue.trim()) onRename(wsId, editValue.trim());
        setEditingId(null);
    };

    return (
        <div className="ws-tabs-bar">
            {workspaces.map(ws => (
                <div
                    key={ws.id}
                    className={`ws-tab ${ws.id === activeId ? 'ws-tab-active' : ''}`}
                    onClick={() => onSwitch(ws.id)}
                >
                    <span className="ws-tab-icon">☰</span>

                    {editingId === ws.id ? (
                        <input
                            className="ws-tab-rename-input"
                            value={editValue}
                            autoFocus
                            onChange={e => setEditValue(e.target.value)}
                            onBlur={() => commitRename(ws.id)}
                            onKeyDown={e => {
                                if (e.key === 'Enter') commitRename(ws.id);
                                if (e.key === 'Escape') setEditingId(null);
                            }}
                            onClick={e => e.stopPropagation()}
                        />
                    ) : (
                        <span className="ws-tab-name" onDoubleClick={e => startRename(ws, e)}>
                            {ws.name}
                        </span>
                    )}

                    <span className="ws-tab-count" title="Classes in workspace">
                        {ws.classes.length}
                    </span>

                    {workspaces.length > 1 && (
                        <button
                            className="ws-tab-close"
                            title="Close workspace"
                            onClick={e => { e.stopPropagation(); onClose(ws.id); }}
                        >×</button>
                    )}
                </div>
            ))}

            <button className="ws-tab-add" onClick={onAdd} title="New workspace">
                + New
            </button>
        </div>
    );
}
