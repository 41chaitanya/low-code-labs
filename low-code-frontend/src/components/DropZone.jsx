/**
 * DropZone.jsx
 * Droppable area inside container nodes.
 *
 * Fix: Uses e.currentTarget to disambiguate enter/leave events caused by
 * child elements, replacing the enterCount approach which mis-counts when
 * sibling DropZones are nested (e.g., drop variable, then drag another one).
 */
import { useRef, useState } from 'react';
import { canDropInto, getDropError } from '../utils/validation';

export default function DropZone({ containerId, containerType, onValidDrop, isEmpty, children }) {
    const [dropState, setDropState] = useState('idle'); // idle | valid | invalid
    const [errorMsg, setErrorMsg] = useState('');
    const errorTimer = useRef(null);
    // Track whether the cursor is "inside" this exact drop zone element
    const isOver = useRef(false);

    const getValidity = () => {
        const dragType = window.__drag?.type;
        if (!dragType) return { valid: false, error: '' };
        const error = getDropError(dragType, containerType);
        return { valid: !error, error: error || '' };
    };

    const handleDragEnter = (e) => {
        // Only handle if entering THIS element, not a child re-triggering on the way out
        if (e.target === e.currentTarget || !isOver.current) {
            e.preventDefault();
            e.stopPropagation();
            isOver.current = true;
            const { valid } = getValidity();
            setDropState(valid ? 'valid' : 'invalid');
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const { valid } = getValidity();
        e.dataTransfer.dropEffect = valid ? 'copy' : 'none';
        // Ensure highlight stays active while hovering
        if (dropState === 'idle') {
            setDropState(valid ? 'valid' : 'invalid');
        }
    };

    const handleDragLeave = (e) => {
        e.stopPropagation();
        // Only clear when the cursor leaves the drop zone element itself
        // relatedTarget is where the cursor went to; if it's outside this element, we left
        if (!e.currentTarget.contains(e.relatedTarget)) {
            isOver.current = false;
            setDropState('idle');
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        isOver.current = false;
        setDropState('idle');

        const source = e.dataTransfer.getData('source');
        const nodeType = e.dataTransfer.getData('nodeType');
        const nodeId = e.dataTransfer.getData('nodeId');

        if (!nodeType) return; // empty drag

        const error = getDropError(nodeType, containerType);
        if (error) {
            setErrorMsg(error);
            clearTimeout(errorTimer.current);
            errorTimer.current = setTimeout(() => setErrorMsg(''), 3500);
            return;
        }

        onValidDrop({ source, nodeType, nodeId, containerId });
        setErrorMsg('');
    };

    const cls = [
        'drop-zone',
        isEmpty ? 'dz-empty' : '',
        dropState === 'valid' ? 'dz-valid' : '',
        dropState === 'invalid' ? 'dz-invalid' : '',
    ].filter(Boolean).join(' ');

    return (
        <div
            className={cls}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            {isEmpty && dropState === 'idle' && (
                <div className="dz-hint">
                    <span className="dz-hint-icon">⬇</span>
                    Drop components here
                </div>
            )}
            {children}
            {errorMsg && (
                <div className="dz-error-toast">
                    <span>⚠️</span> {errorMsg}
                </div>
            )}
        </div>
    );
}
