/**
 * NestedCanvas.jsx
 * The main programming canvas — a root-level DropZone that accepts Class nodes,
 * then recursively renders the entire program tree using ProgramNode.
 */
import ProgramNode from './ProgramNode';
import DropZone from './DropZone';
import { ProgramContext } from '../context/ProgramContext';

export default function NestedCanvas({ rootNodes, onValidDrop, updateNode, deleteNode, addElseIf, addElse, updateElseIf, deleteElseIf, deleteElse }) {
    const isEmpty = rootNodes.length === 0;

    return (
        <ProgramContext.Provider value={{ onValidDrop, updateNode, deleteNode, addElseIf, addElse, updateElseIf, deleteElseIf, deleteElse }}>
            <div className="nested-canvas">
                {/* Root-level drop zone — only Class nodes allowed here */}
                <DropZone
                    containerId="__ROOT__"
                    containerType={null}        /* null means "canvas root" */
                    onValidDrop={onValidDrop}
                    isEmpty={isEmpty}
                >
                    {rootNodes.map(node => (
                        <ProgramNode key={node.id} node={node} depth={0} />
                    ))}
                </DropZone>

                {isEmpty && (
                    <div className="canvas-empty-state">
                        <div className="ces-icon">📦</div>
                        <div className="ces-title">Start building your Java program</div>
                        <div className="ces-sub">Drag a <strong>Class</strong> from the left panel onto the canvas</div>
                        <div className="ces-steps">
                            <span>📦 Class</span>
                            <span className="ces-arrow">→</span>
                            <span>⚡ Main</span>
                            <span className="ces-arrow">→</span>
                            <span>🖨 Print</span>
                            <span className="ces-arrow">→</span>
                            <span className="ces-run">▶ Run</span>
                        </div>
                    </div>
                )}
            </div>
        </ProgramContext.Provider>
    );
}
