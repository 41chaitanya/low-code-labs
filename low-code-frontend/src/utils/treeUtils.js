/**
 * treeUtils.js
 * Pure functions for immutable tree manipulation.
 * The program state is an array of root-level AST nodes (each a tree).
 */

let _counter = 1;
export const newId = () => `n${_counter++}_${Math.random().toString(36).slice(2, 6)}`;

/** Create a fresh node with default fields by type */
export function createNode(type) {
    const base = { id: newId(), type, children: [] };
    switch (type) {
        case 'class': return { ...base, name: 'Untitled' };
        case 'method': return { ...base, name: 'myMethod', returnType: 'void' };
        case 'variable': return { ...base, datatype: 'int', name: 'x', value: '0' };
        case 'print': return { ...base, value: '"Hello World"' };
        case 'if': return { ...base, condition: 'x > 0' };
        case 'for': return { ...base, init: 'int i = 0', condition: 'i < 10', update: 'i++' };
        default: return base;
    }
}

/** Walk a single tree node, applying fn. Returns null to delete the node. */
function mapNode(node, fn) {
    const result = fn(node);
    if (result === null) return null;
    const children = (result.children || [])
        .map(c => mapNode(c, fn))
        .filter(Boolean);
    return { ...result, children };
}

/** Add a child node into the tree at parentId. '__ROOT__' appends to roots array. */
export function addNodeTo(roots, parentId, child) {
    if (parentId === '__ROOT__') return [...roots, child];
    return roots
        .map(root => mapNode(root, node => {
            if (node.id === parentId) {
                return { ...node, children: [...(node.children || []), child] };
            }
            return node;
        }))
        .filter(Boolean);
}

/** Remove a node (and all its descendants) by id */
export function deleteNodeById(roots, nodeId) {
    return roots
        .map(root => mapNode(root, node => (node.id === nodeId ? null : node)))
        .filter(Boolean);
}

/** Update fields of a node by id */
export function updateNodeById(roots, nodeId, fields) {
    return roots.map(root =>
        mapNode(root, node => (node.id === nodeId ? { ...node, ...fields } : node))
    );
}

/** Find a node by id (returns the node or null) */
export function findNodeById(roots, nodeId) {
    function search(node) {
        if (!node) return null;
        if (node.id === nodeId) return node;
        for (const c of node.children || []) {
            const found = search(c);
            if (found) return found;
        }
        return null;
    }
    for (const root of roots) {
        const found = search(root);
        if (found) return found;
    }
    return null;
}

/** Check if `descendantId` exists inside the subtree rooted at `ancestorId` */
function isDescendant(roots, ancestorId, descendantId) {
    const ancestor = findNodeById(roots, ancestorId);
    if (!ancestor) return false;
    function check(node) {
        if (node.id === descendantId) return true;
        return (node.children || []).some(check);
    }
    return (ancestor.children || []).some(check);
}

/** Move an existing node to a new parent (handles both in-tree and to root) */
export function moveNodeTo(roots, nodeId, targetParentId) {
    if (nodeId === targetParentId) return roots; // can't drop onto itself
    if (targetParentId !== '__ROOT__' && isDescendant(roots, nodeId, targetParentId)) {
        return roots; // can't drop into own descendant
    }
    const node = findNodeById(roots, nodeId);
    if (!node) return roots;
    const withoutNode = deleteNodeById(roots, nodeId);
    return addNodeTo(withoutNode, targetParentId, node);
}
