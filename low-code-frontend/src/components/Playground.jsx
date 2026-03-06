/**
 * Playground.jsx
 * Free-form canvas + inheritance connecting mode.
 * When in connecting mode (connectingFrom != null):
 *   - Mouse move shows a rubber-band line
 *   - Clicking a ClassBox body completes the connection
 *   - Pressing Escape cancels
 */
import { useRef, useState, useCallback, useEffect } from 'react';
import ClassBox from './ClassBox';
import InheritanceArrows from './InheritanceArrows';
import { canDropInto, getDropError } from '../utils/validation';

export default function Playground({
    classes,
    activeClassId,
    onClassDrop,
    onClassPositionChange,
    onClassUpdate,
    onClassDelete,
    onActivate,
    onSetExtends,    // (childClassId, parentClassId) => void
    onClearExtends,  // (childClassId) => void
}) {
    const pgRef = useRef(null);
    const innerRef = useRef(null);
    const [connectingFrom, setConnectingFrom] = useState(null);
    const [cursorPos, setCursorPos] = useState(null);
    const [zoom, setZoom] = useState(1);

    /* ── Escape key / click-outside cancels connection mode ─────────────── */
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') { setConnectingFrom(null); setCursorPos(null); }
            // Zoom controls
            if ((e.ctrlKey || e.metaKey) && e.key === '+') {
                e.preventDefault();
                setZoom(z => Math.min(z + 0.1, 5));
            }
            if ((e.ctrlKey || e.metaKey) && e.key === '-') {
                e.preventDefault();
                setZoom(z => Math.max(z - 0.1, 0.1));
            }
            if ((e.ctrlKey || e.metaKey) && e.key === '0') {
                e.preventDefault();
                setZoom(1);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    /* ── Rubber band cursor tracking ────────────────────────────────────── */
    const handleMouseMove = (e) => {
        if (!connectingFrom) return;
        const rect = pgRef.current.getBoundingClientRect();
        setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };

    /* ── Playground click: cancel connection mode if clicking empty space ── */
    const handlePlaygroundClick = () => {
        if (connectingFrom) { setConnectingFrom(null); setCursorPos(null); }
    };

    /* ── Complete connection ────────────────────────────────────────────── */
    const handleCompleteConnect = useCallback((targetClassId) => {
        if (!connectingFrom || connectingFrom === targetClassId) {
            setConnectingFrom(null); setCursorPos(null);
            return;
        }
        onSetExtends(connectingFrom, targetClassId);
        setConnectingFrom(null);
        setCursorPos(null);
    }, [connectingFrom, onSetExtends]);

    /* ── Zoom handlers ──────────────────────────────────────────────────── */
    const handleZoomIn = () => {
        setZoom(z => Math.min(z + 0.1, 5));
    };

    const handleZoomOut = () => {
        setZoom(z => Math.max(z - 0.1, 0.1));
    };

    const handleZoomReset = () => {
        setZoom(1);
    };

    const handleWheel = (e) => {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (e.deltaY < 0) {
                handleZoomIn();
            } else {
                handleZoomOut();
            }
        }
    };

    /* ── Palette class drop onto playground ─────────────────────────────── */
    const dragEnterCount = useRef(0);

    const handleDragEnter = (e) => {
        e.preventDefault(); e.stopPropagation();
        dragEnterCount.current += 1;
        const type = window.__drag?.type;
        const ok = canDropInto(type, null);
        e.currentTarget.classList.toggle('pg-drop-valid', ok);
        e.currentTarget.classList.toggle('pg-drop-invalid', !ok);
    };
    const handleDragOver = (e) => {
        e.preventDefault(); e.stopPropagation();
        e.dataTransfer.dropEffect = canDropInto(window.__drag?.type, null) ? 'copy' : 'none';
    };
    const handleDragLeave = (e) => {
        e.stopPropagation();
        dragEnterCount.current -= 1;
        if (dragEnterCount.current <= 0) {
            dragEnterCount.current = 0;
            e.currentTarget.classList.remove('pg-drop-valid', 'pg-drop-invalid');
        }
    };
    const handleDrop = (e) => {
        e.preventDefault(); e.stopPropagation();
        dragEnterCount.current = 0;
        e.currentTarget.classList.remove('pg-drop-valid', 'pg-drop-invalid');
        const source = e.dataTransfer.getData('source');
        const nodeType = e.dataTransfer.getData('nodeType');
        if (source === 'canvas') return;
        if (getDropError(nodeType, null)) return;
        const rect = pgRef.current.getBoundingClientRect();
        onClassDrop({ x: Math.max(10, e.clientX - rect.left - 100), y: Math.max(10, e.clientY - rect.top - 20) });
    };

    const isEmpty = classes.length === 0;

    return (
        <div
            className={`playground${connectingFrom ? ' playground-connecting' : ''}`}
            ref={pgRef}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onMouseMove={handleMouseMove}
            onWheel={handleWheel}
            onClick={handlePlaygroundClick}
        >
            {/* Zoom Controls */}
            <div className="zoom-controls">
                <button 
                    className="zoom-btn zoom-btn-in" 
                    onClick={handleZoomIn}
                    title="Zoom In (Ctrl/Cmd + +)"
                >
                    +
                </button>
                <div className="zoom-level">{Math.round(zoom * 100)}%</div>
                <button 
                    className="zoom-btn zoom-btn-out" 
                    onClick={handleZoomOut}
                    title="Zoom Out (Ctrl/Cmd + -)"
                >
                    −
                </button>
                <button 
                    className="zoom-btn zoom-btn-reset" 
                    onClick={handleZoomReset}
                    title="Reset Zoom (Ctrl/Cmd + 0)"
                >
                    ↺
                </button>
            </div>

            <div 
                className="pg-inner"
                ref={innerRef}
                style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
            >
                {/* SVG inheritance arrows layer */}
                <InheritanceArrows
                    classes={classes}
                    connectingFrom={connectingFrom}
                    cursorPos={cursorPos}
                />

                {classes.map(cls => (
                    <ClassBox
                        key={cls.id}
                        classNode={cls}
                        isActive={cls.id === activeClassId}
                        onPositionChange={onClassPositionChange}
                        onClassUpdate={onClassUpdate}
                        onClassDelete={onClassDelete}
                        onActivate={onActivate}
                        playgroundRef={pgRef}
                        connectingFrom={connectingFrom}
                        onStartConnect={(id) => { setConnectingFrom(id); setCursorPos(null); }}
                        onCompleteConnect={handleCompleteConnect}
                        onClearExtends={onClearExtends}
                    />
                ))}

                {isEmpty && (
                    <div className="pg-empty">
                        <div className="pg-empty-icon">📦</div>
                        <div className="pg-empty-title">Drag a Class here to start</div>
                        <div className="pg-empty-sub">Each Class becomes a separate <code>.java</code> file</div>
                        <div className="pg-empty-steps">
                            <span>📦 Class</span><span>→</span>
                            <span>⚡ Main</span><span>→</span>
                            <span>🖨 Print</span><span>→</span>
                            <span className="pg-empty-run">▶ Run</span>
                        </div>
                    </div>
                )}

                {/* Connecting mode hint */}
                {connectingFrom && (
                    <div className="pg-connect-hint">
                        Click another class to set it as <strong>parent</strong> &nbsp;|&nbsp; <kbd>Esc</kbd> to cancel
                    </div>
                )}
            </div>
        </div>
    );
}
