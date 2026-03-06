/**
 * ClassBox.jsx
 * Draggable class container on the Playground.
 * Now includes a connector handle (⊕ button on right edge) to initiate
 * inheritance arrows. Click ⊕ to start drawing an extends relationship.
 * Click the class body to become the target class while connecting.
 */
import { useCallback, useRef } from 'react';
import { ProgramContext } from '../context/ProgramContext';
import DropZone from './DropZone';
import ProgramNode from './ProgramNode';
import {
    classAddNode, classDeleteNode, classUpdateNode, classMoveNode, createNode,
    classAddElseIf, classAddElse, classUpdateElseIf, classDeleteElseIf, classDeleteElse,
} from '../utils/workspaceUtils';

export default function ClassBox({
    classNode,
    isActive,
    onPositionChange,
    onClassUpdate,
    onClassDelete,
    onActivate,
    playgroundRef,
    // Inheritance props
    connectingFrom,      // classId currently being connected from (or null)
    onStartConnect,      // (classId) => void  — user clicked ⊕
    onCompleteConnect,   // (targetClassId) => void — user clicked a target class
    onClearExtends,      // (classId) => void — remove existing extends
}) {
    const pos = classNode._pos || { x: 40, y: 40 };
    const dragRef = useRef(null);

    /* ── Header drag ────────────────────────────────────────────────────── */
    const handleHeaderMouseDown = (e) => {
        if (e.button !== 0) return;
        if (['INPUT', 'BUTTON', 'SELECT'].includes(e.target.tagName)) return;
        e.preventDefault();
        e.stopPropagation();
        onActivate(classNode.id);

        dragRef.current = {
            startMouse: { x: e.clientX, y: e.clientY },
            startPos: { x: pos.x, y: pos.y },
        };
        const onMove = (me) => {
            if (!dragRef.current) return;
            const dx = me.clientX - dragRef.current.startMouse.x;
            const dy = me.clientY - dragRef.current.startMouse.y;
            onPositionChange(classNode.id, {
                x: Math.max(0, dragRef.current.startPos.x + dx),
                y: Math.max(0, dragRef.current.startPos.y + dy),
            });
        };
        const onUp = () => {
            dragRef.current = null;
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
    };

    /* ── ProgramContext handlers ──────────────────────────────────────── */
    const onValidDrop = useCallback(({ source, nodeType, nodeId, containerId }) => {
        onClassUpdate(classNode.id, (cls) => {
            if (source === 'palette') {
                return classAddNode(cls, containerId, createNode(nodeType));
            }
            return classMoveNode(cls, nodeId, containerId);
        });
    }, [classNode.id, onClassUpdate]);

    const updateNode = useCallback((nodeId, fields) => {
        onClassUpdate(classNode.id, cls => classUpdateNode(cls, nodeId, fields));
    }, [classNode.id, onClassUpdate]);

    const deleteNode = useCallback((nodeId) => {
        onClassUpdate(classNode.id, cls => classDeleteNode(cls, nodeId));
    }, [classNode.id, onClassUpdate]);

    const addElseIf = useCallback((nodeId) => {
        onClassUpdate(classNode.id, cls => classAddElseIf(cls, nodeId));
    }, [classNode.id, onClassUpdate]);

    const addElse = useCallback((nodeId) => {
        onClassUpdate(classNode.id, cls => classAddElse(cls, nodeId));
    }, [classNode.id, onClassUpdate]);

    const updateElseIf = useCallback((nodeId, elifIndex, fields) => {
        onClassUpdate(classNode.id, cls => classUpdateElseIf(cls, nodeId, elifIndex, fields));
    }, [classNode.id, onClassUpdate]);

    const deleteElseIf = useCallback((nodeId, elifIndex) => {
        onClassUpdate(classNode.id, cls => classDeleteElseIf(cls, nodeId, elifIndex));
    }, [classNode.id, onClassUpdate]);

    const deleteElse = useCallback((nodeId) => {
        onClassUpdate(classNode.id, cls => classDeleteElse(cls, nodeId));
    }, [classNode.id, onClassUpdate]);

    const updateClassName = (name) => {
        onClassUpdate(classNode.id, cls => ({ ...cls, name }));
    };

    /* ── Inheritance click ──────────────────────────────────────────────── */
    const handleClassBodyClick = (e) => {
        e.stopPropagation();
        if (connectingFrom && connectingFrom !== classNode.id) {
            // complete the connection — this class is the parent
            onCompleteConnect(classNode.id);
        } else {
            onActivate(classNode.id);
        }
    };

    const hasMain = (classNode.children || []).some(c => c.type === 'main');
    const isEmpty = !classNode.children || classNode.children.length === 0;
    const isSource = connectingFrom === classNode.id;
    const hasExtends = !!classNode.ext;

    return (
        <ProgramContext.Provider value={{ onValidDrop, updateNode, deleteNode, addElseIf, addElse, updateElseIf, deleteElseIf, deleteElse }}>
            <div
                className={[
                    'classbox',
                    isActive ? 'classbox-active' : '',
                    isSource ? 'classbox-connecting' : '',
                    connectingFrom && connectingFrom !== classNode.id ? 'classbox-target-hint' : '',
                ].filter(Boolean).join(' ')}
                style={{ left: pos.x, top: pos.y }}
                onClick={handleClassBodyClick}
            >
                {/* ── Header ─────────────────────────────────────────────────────── */}
                <div className="classbox-header" onMouseDown={handleHeaderMouseDown}>
                    <span className="classbox-icon">📦</span>
                    <span className="classbox-kw">class</span>
                    <input
                        className="classbox-name-input"
                        value={classNode.name || ''}
                        onChange={e => updateClassName(e.target.value)}
                        placeholder="ClassName"
                        onClick={e => e.stopPropagation()}
                        title="Class name (also sets file name)"
                    />
                    <span className="classbox-fname">.java</span>
                    {hasExtends && (
                        <span className="classbox-ext" title={`extends ${classNode.ext}`}>
                            ↗ {classNode.ext}
                            <button
                                className="classbox-ext-remove"
                                title="Remove inheritance"
                                onClick={e => { e.stopPropagation(); onClearExtends(classNode.id); }}
                            >✕</button>
                        </span>
                    )}
                    {hasMain && <span className="classbox-runnable" title="Contains main()">▶</span>}
                    <button
                        className="classbox-delete"
                        title="Delete class"
                        onClick={e => { e.stopPropagation(); onClassDelete(classNode.id); }}
                    >✕</button>
                </div>

                {/* ── Body / inner DropZone ────────────────────────────────────── */}
                <div className="classbox-body">
                    <DropZone
                        containerId={classNode.id}
                        containerType="class"
                        onValidDrop={onValidDrop}
                        isEmpty={isEmpty}
                    >
                        {(classNode.children || []).map(child => (
                            <ProgramNode key={child.id} node={child} depth={0} />
                        ))}
                    </DropZone>
                </div>

                <div className="classbox-footer">{'}'}</div>

                {/* ── Connector handle (right edge) ────────────────────────────── */}
                <button
                    className={`classbox-connector ${isSource ? 'classbox-connector-active' : ''}`}
                    title={isSource ? 'Click another class to set as parent' : 'Draw inheritance arrow'}
                    onClick={e => {
                        e.stopPropagation();
                        if (isSource) {
                            onStartConnect(null); // cancel
                        } else {
                            onStartConnect(classNode.id);
                        }
                    }}
                >
                    {isSource ? '◎' : '⊕'}
                </button>
            </div>
        </ProgramContext.Provider>
    );
}
