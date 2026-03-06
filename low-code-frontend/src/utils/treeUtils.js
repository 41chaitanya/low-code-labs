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
    
    // Also map through else if and else children for 'if' nodes
    let mapped = { ...result, children };
    if (result.type === 'if') {
        if (Array.isArray(result.elseIf)) {
            mapped.elseIf = result.elseIf.map(elif => ({
                ...elif,
                children: (elif.children || []).map(c => mapNode(c, fn)).filter(Boolean),
            }));
        }
        if (result.elseChildren) {
            mapped.elseChildren = (result.elseChildren || [])
                .map(c => mapNode(c, fn))
                .filter(Boolean);
        }
    }
    return mapped;
}

/** Add a child node into the tree at parentId. '__ROOT__' appends to roots array. */
export function addNodeTo(roots, parentId, child) {
    if (parentId === '__ROOT__') return [...roots, child];
    
    // Handle special container IDs for else if and else blocks: ${nodeId}-elif-${idx} or ${nodeId}-else
    const elifMatch = parentId.match(/^(.+)-elif-(\d+)$/);
    const elseMatch = parentId.match(/^(.+)-else$/);
    
    if (elifMatch) {
        const [, nodeId, idxStr] = elifMatch;
        const elifIdx = parseInt(idxStr, 10);
        return roots.map(root =>
            mapNode(root, node => {
                if (node.id === nodeId && node.type === 'if' && Array.isArray(node.elseIf)) {
                    const newElseIf = [...node.elseIf];
                    if (newElseIf[elifIdx]) {
                        newElseIf[elifIdx] = {
                            ...newElseIf[elifIdx],
                            children: [...(newElseIf[elifIdx].children || []), child],
                        };
                    }
                    return { ...node, elseIf: newElseIf };
                }
                return node;
            })
        ).filter(Boolean);
    }
    
    if (elseMatch) {
        const [, nodeId] = elseMatch;
        return roots.map(root =>
            mapNode(root, node => {
                if (node.id === nodeId && node.type === 'if' && node.elseChildren !== undefined) {
                    return {
                        ...node,
                        elseChildren: [...(node.elseChildren || []), child],
                    };
                }
                return node;
            })
        ).filter(Boolean);
    }
    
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
        .map(root => mapNode(root, node => {
            if (node.id === nodeId) return null;
            // Also filter elsseIf and elseChildren
            if (node.type === 'if') {
                let updated = node;
                if (Array.isArray(node.elseIf)) {
                    updated = {
                        ...updated,
                        elseIf: node.elseIf.map(elif => ({
                            ...elif,
                            children: (elif.children || []).filter(c => c.id !== nodeId),
                        })),
                    };
                }
                if (node.elseChildren) {
                    updated = {
                        ...updated,
                        elseChildren: (node.elseChildren || []).filter(c => c.id !== nodeId),
                    };
                }
                return updated;
            }
            return node;
        }))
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
        // Also search in else if and else children
        if (node.type === 'if') {
            if (Array.isArray(node.elseIf)) {
                for (const elif of node.elseIf) {
                    for (const c of elif.children || []) {
                        const found = search(c);
                        if (found) return found;
                    }
                }
            }
            if (node.elseChildren) {
                for (const c of node.elseChildren || []) {
                    const found = search(c);
                    if (found) return found;
                }
            }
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
        if ((node.children || []).some(check)) return true;
        // Also check in else if and else children
        if (node.type === 'if') {
            if (Array.isArray(node.elseIf)) {
                for (const elif of node.elseIf) {
                    if ((elif.children || []).some(check)) return true;
                }
            }
            if (node.elseChildren) {
                if ((node.elseChildren || []).some(check)) return true;
            }
        }
        return false;
    }
    return check(ancestor);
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

/** Add an else if block to an if node */
export function addElseIf(roots, nodeId) {
    return roots.map(root =>
        mapNode(root, node => {
            if (node.id === nodeId && node.type === 'if') {
                const newElseIf = { condition: 'true', children: [] };
                return {
                    ...node,
                    elseIf: [...(node.elseIf || []), newElseIf],
                };
            }
            return node;
        })
    );
}

/** Add an else block to an if node */
export function addElse(roots, nodeId) {
    return roots.map(root =>
        mapNode(root, node => {
            if (node.id === nodeId && node.type === 'if') {
                return {
                    ...node,
                    elseChildren: [],
                };
            }
            return node;
        })
    );
}

/** Update a specific else if block by index */
export function updateElseIf(roots, nodeId, elifIndex, fields) {
    return roots.map(root =>
        mapNode(root, node => {
            if (node.id === nodeId && node.type === 'if' && Array.isArray(node.elseIf)) {
                const newElseIf = [...node.elseIf];
                if (newElseIf[elifIndex]) {
                    newElseIf[elifIndex] = { ...newElseIf[elifIndex], ...fields };
                }
                return { ...node, elseIf: newElseIf };
            }
            return node;
        })
    );
}

/** Delete a specific else if block by index */
export function deleteElseIf(roots, nodeId, elifIndex) {
    return roots.map(root =>
        mapNode(root, node => {
            if (node.id === nodeId && node.type === 'if' && Array.isArray(node.elseIf)) {
                const newElseIf = node.elseIf.filter((_, idx) => idx !== elifIndex);
                return { ...node, elseIf: newElseIf };
            }
            return node;
        })
    );
}

/** Delete the else block from an if node */
export function deleteElse(roots, nodeId) {
    return roots.map(root =>
        mapNode(root, node => {
            if (node.id === nodeId && node.type === 'if') {
                const { elseChildren, ...rest } = node;
                return rest;
            }
            return node;
        })
    );
}
