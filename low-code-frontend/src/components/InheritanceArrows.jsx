/**
 * InheritanceArrows.jsx
 * SVG overlay rendered over the playground that draws inheritance arrows.
 * 
 * Arrow direction (UML generalization):
 *   Child class ──▷ Parent class
 *   Hollow triangle arrowhead pointing at the parent.
 *
 * Each class node with an `ext` field (parent class name) gets an arrow.
 */

const BOX_W = 320;  // estimated class box width
const BOX_H = 42;   // estimated header height (connection point y-center)

/** Get the best edge connection point between two class boxes */
function getEndpoints(child, parent) {
    const cx = child._pos.x + BOX_W / 2;
    const cy = child._pos.y + BOX_H / 2;
    const px = parent._pos.x + BOX_W / 2;
    const py = parent._pos.y + BOX_H / 2;

    // connect right/left edges based on relative horizontal position
    let x1, y1, x2, y2;
    if (cx <= px) {
        // child is to the left → exit child's right, enter parent's left
        x1 = child._pos.x + BOX_W;
        y1 = child._pos.y + BOX_H / 2;
        x2 = parent._pos.x;
        y2 = parent._pos.y + BOX_H / 2;
    } else {
        // child is to the right → exit child's left, enter parent's right
        x1 = child._pos.x;
        y1 = child._pos.y + BOX_H / 2;
        x2 = parent._pos.x + BOX_W;
        y2 = parent._pos.y + BOX_H / 2;
    }
    return { x1, y1, x2, y2 };
}

export default function InheritanceArrows({
    classes,
    connectingFrom,   // classId being connected from (null if not in connecting mode)
    cursorPos,        // {x,y} of mouse cursor on playground (for rubber band line)
}) {
    // Build a map of className → classNode for quick lookup
    const byName = {};
    classes.forEach(c => { byName[c.name] = c; });

    // Collect all real connections
    const connections = classes.filter(c => c.ext && byName[c.ext]);

    // Source for rubber band line
    const fromClass = connectingFrom ? classes.find(c => c.id === connectingFrom) : null;

    return (
        <svg
            className="pg-arrows-svg"
            style={{
                position: 'absolute', top: 0, left: 0,
                width: '100%', height: '100%',
                pointerEvents: 'none', overflow: 'visible',
                zIndex: 5,
            }}
        >
            <defs>
                {/* Open (hollow) triangle — UML generalization */}
                <marker
                    id="inherit-arrow"
                    markerWidth="12" markerHeight="10"
                    refX="11" refY="5"
                    orient="auto"
                >
                    <path
                        d="M 0 0 L 11 5 L 0 10 Z"
                        fill="none" stroke="#818cf8" strokeWidth="1.8"
                    />
                </marker>
                {/* Rubber band arrow (green) */}
                <marker
                    id="connecting-arrow"
                    markerWidth="12" markerHeight="10"
                    refX="11" refY="5"
                    orient="auto"
                >
                    <path
                        d="M 0 0 L 11 5 L 0 10 Z"
                        fill="none" stroke="#10b981" strokeWidth="1.8"
                    />
                </marker>
            </defs>

            {/* Real inheritance arrows */}
            {connections.map(child => {
                const parent = byName[child.ext];
                const { x1, y1, x2, y2 } = getEndpoints(child, parent);
                // Bend the line with a cubic bezier for nicer curves
                const mx = (x1 + x2) / 2;
                return (
                    <g key={`${child.id}->${parent.id}`}>
                        <path
                            d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                            fill="none"
                            stroke="#6366f1"
                            strokeWidth="2"
                            strokeDasharray="6 3"
                            markerEnd="url(#inherit-arrow)"
                        />
                        {/* Label */}
                        <text
                            x={mx} y={(y1 + y2) / 2 - 6}
                            textAnchor="middle"
                            fontSize="10" fill="#818cf8"
                            fontFamily="monospace" fontStyle="italic"
                        >
                            extends
                        </text>
                    </g>
                );
            })}

            {/* Rubber band line while connecting */}
            {fromClass && cursorPos && (
                <line
                    x1={fromClass._pos.x + BOX_W}
                    y1={fromClass._pos.y + BOX_H / 2}
                    x2={cursorPos.x}
                    y2={cursorPos.y}
                    stroke="#10b981"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    markerEnd="url(#connecting-arrow)"
                />
            )}
        </svg>
    );
}
