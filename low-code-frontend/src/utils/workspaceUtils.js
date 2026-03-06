/**
 * workspaceUtils.js
 * Utilities for workspace-level state management.
 * A workspace contains multiple class nodes, each with a free position on the playground.
 */
import { addNodeTo, deleteNodeById, updateNodeById, moveNodeTo, findNodeById, addElseIf, addElse, updateElseIf, deleteElseIf, deleteElse } from './treeUtils';
import { createNode } from './treeUtils';

export { createNode };

let _wsCounter = 1;
let _clsCounter = 1;

/** Create a blank workspace */
export function createWorkspace(name) {
    return {
        id: `ws_${Date.now()}_${_wsCounter++}`,
        name: name || `Workspace ${_wsCounter - 1}`,
        classes: [],      // Array of class AST nodes with _pos: {x,y}
        activeClassId: null,
    };
}

/** Create a new class node with playground position */
export function createClassNode(name = 'Untitled', pos = null) {
    const id = `cls_${Date.now()}_${_clsCounter++}`;
    return {
        id,
        type: 'class',
        name,
        children: [],
        _pos: pos || { x: 40 + (_clsCounter % 5) * 30, y: 40 + (_clsCounter % 4) * 30 },
    };
}

/** Add a class node to a workspace */
export function addClassToWs(workspaces, wsId, classNode) {
    return workspaces.map(ws =>
        ws.id !== wsId ? ws :
            { ...ws, classes: [...ws.classes, classNode], activeClassId: classNode.id }
    );
}

/** Remove a class from a workspace */
export function removeClassFromWs(workspaces, wsId, classId) {
    return workspaces.map(ws => {
        if (ws.id !== wsId) return ws;
        const classes = ws.classes.filter(c => c.id !== classId);
        const activeClassId = classes.length
            ? (ws.activeClassId === classId ? classes[0].id : ws.activeClassId)
            : null;
        return { ...ws, classes, activeClassId };
    });
}

/** Update position of a class box on the playground */
export function updateClassPos(workspaces, wsId, classId, pos) {
    return workspaces.map(ws => {
        if (ws.id !== wsId) return ws;
        return {
            ...ws,
            classes: ws.classes.map(c => c.id === classId ? { ...c, _pos: pos } : c),
        };
    });
}

/** Apply an updater function to a specific class node */
export function updateClassNode(workspaces, wsId, classId, updater) {
    return workspaces.map(ws => {
        if (ws.id !== wsId) return ws;
        return {
            ...ws,
            classes: ws.classes.map(c => c.id === classId ? updater(c) : c),
        };
    });
}

/** Set the active (open) class file in a workspace */
export function setActiveClass(workspaces, wsId, classId) {
    return workspaces.map(ws =>
        ws.id !== wsId ? ws : { ...ws, activeClassId: classId }
    );
}

/** Rename a workspace tab */
export function renameWorkspace(workspaces, wsId, name) {
    return workspaces.map(ws => ws.id !== wsId ? ws : { ...ws, name });
}

/* ── Per-Class Tree Operations ────────────────────────────────────────── */
/* These operate on classNode.children via treeUtils */

export function classAddNode(classNode, containerId, newNode) {
    if (containerId === classNode.id) {
        return { ...classNode, children: [...classNode.children, newNode] };
    }
    return { ...classNode, children: addNodeTo(classNode.children, containerId, newNode) };
}

export function classDeleteNode(classNode, nodeId) {
    return { ...classNode, children: deleteNodeById(classNode.children, nodeId) };
}

export function classUpdateNode(classNode, nodeId, fields) {
    return { ...classNode, children: updateNodeById(classNode.children, nodeId, fields) };
}

export function classMoveNode(classNode, nodeId, targetId) {
    if (targetId === classNode.id) {
        const node = findNodeById(classNode.children, nodeId);
        if (!node) return classNode;
        const without = deleteNodeById(classNode.children, nodeId);
        return { ...classNode, children: [...without, node] };
    }
    return { ...classNode, children: moveNodeTo(classNode.children, nodeId, targetId) };
}

export function classAddElseIf(classNode, nodeId) {
    return { ...classNode, children: addElseIf(classNode.children, nodeId) };
}

export function classAddElse(classNode, nodeId) {
    return { ...classNode, children: addElse(classNode.children, nodeId) };
}

export function classUpdateElseIf(classNode, nodeId, elifIndex, fields) {
    return { ...classNode, children: updateElseIf(classNode.children, nodeId, elifIndex, fields) };
}

export function classDeleteElseIf(classNode, nodeId, elifIndex) {
    return { ...classNode, children: deleteElseIf(classNode.children, nodeId, elifIndex) };
}

export function classDeleteElse(classNode, nodeId) {
    return { ...classNode, children: deleteElse(classNode.children, nodeId) };
}

/** Find which classes in a workspace have a main method (are runnable) */
export function findRunnableClasses(workspace) {
    return (workspace?.classes || []).filter(cls =>
        (cls.children || []).some(c => c.type === 'main')
    );
}

/** Mark a child class as extending a parent class (by parent class name) */
export function setClassExtends(workspaces, wsId, childClassId, parentClassName) {
    return updateClassNode(workspaces, wsId, childClassId, cls => ({ ...cls, ext: parentClassName }));
}

/** Remove the extends relationship from a child class */
export function clearClassExtends(workspaces, wsId, childClassId) {
    return updateClassNode(workspaces, wsId, childClassId, cls => {
        const { ext, ...rest } = cls;
        return rest;
    });
}
