/**
 * validation.js
 * Java syntax rule engine for the drag-and-drop canvas.
 * Determines what component types can be placed inside which containers.
 */

export const ALLOWED_CHILDREN = {
    class: ['main', 'method', 'variable'],
    main: ['variable', 'print', 'if', 'for'],
    method: ['variable', 'print', 'if', 'for'],
    if: ['variable', 'print', 'if', 'for'],
    for: ['variable', 'print', 'if', 'for'],
};

export const CONTAINER_TYPES = new Set(['class', 'main', 'method', 'if', 'for']);
export const LEAF_TYPES = new Set(['variable', 'print']);

const FRIENDLY_NAMES = {
    class: 'Class', main: 'Main Method', method: 'Method',
    variable: 'Variable', print: 'Print Statement', if: 'If / Else', for: 'For Loop',
};

/**
 * Returns true if childType can be dropped into parentType.
 * parentType === null means the root canvas level.
 */
export function canDropInto(childType, parentType) {
    if (!parentType) return childType === 'class'; // only Class at root
    return (ALLOWED_CHILDREN[parentType] || []).includes(childType);
}

/**
 * Returns a human-readable error string, or null if valid.
 */
export function getDropError(childType, parentType) {
    const child = FRIENDLY_NAMES[childType] || childType;
    const parent = FRIENDLY_NAMES[parentType] || parentType;

    if (!parentType) {
        if (childType !== 'class')
            return `"${child}" cannot be placed at root. Java requires everything inside a Class.`;
        return null;
    }

    if (!ALLOWED_CHILDREN[parentType])
        return `"${parent}" does not accept child components.`;

    if (!canDropInto(childType, parentType)) {
        const allowed = (ALLOWED_CHILDREN[parentType] || [])
            .map(t => FRIENDLY_NAMES[t] || t).join(', ');
        return `Cannot place "${child}" inside "${parent}". Allowed: ${allowed}.`;
    }

    return null;
}
