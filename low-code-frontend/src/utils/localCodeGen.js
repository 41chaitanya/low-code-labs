/**
 * localCodeGen.js — Client-side Java code generator
 * Mirrors server-side codeGenerator.js so the editor updates instantly
 * without a round-trip to the backend.
 */

function generateNode(node, indent = 0) {
    const pad = '    '.repeat(indent);

    if (!node || !node.type) return '';

    switch (node.type) {
        case 'class': {
            const ext = node.ext ? ` extends ${node.ext}` : '';
            const children = (node.children || []).map(c => generateNode(c, indent + 1)).join('\n');
            return `${pad}public class ${node.name || 'Untitled'}${ext} {\n${children}\n${pad}}`;
        }
        case 'main': {
            const children = (node.children || []).map(c => generateNode(c, indent + 1)).join('\n');
            return `${pad}public static void main(String[] args) {\n${children}\n${pad}}`;
        }
        case 'method': {
            const rt = node.returnType || 'void';
            const children = (node.children || []).map(c => generateNode(c, indent + 1)).join('\n');
            return `${pad}public static ${rt} ${node.name || 'myMethod'}() {\n${children}\n${pad}}`;
        }
        case 'variable': {
            const dt = node.datatype || 'String';
            const name = node.name || 'myVar';
            const val = node.value !== undefined && node.value !== ''
                ? node.value
                : (dt === 'String' ? '""' : '0');
            return `${pad}${dt} ${name} = ${val};`;
        }
        case 'if': {
            const cond = node.condition || 'true';
            const then = (node.children || []).map(c => generateNode(c, indent + 1)).join('\n');
            let code = `${pad}if (${cond}) {\n${then}\n${pad}}`;
            
            // else if blocks
            if (Array.isArray(node.elseIf)) {
                for (const elseIf of node.elseIf) {
                    const elseIfChildren = (elseIf.children || []).map(c => generateNode(c, indent + 1)).join('\n');
                    code += ` else if (${elseIf.condition || 'true'}) {\n${elseIfChildren}\n${pad}}`;
                }
            }
            
            // else block - show if it exists (even if empty)
            if (node.elseChildren) {
                const els = (node.elseChildren || []).map(c => generateNode(c, indent + 1)).join('\n');
                code += ` else {\n${els}\n${pad}}`;
            }
            return code;
        }
        case 'for': {
            const init = node.init || 'int i = 0';
            const cond = node.condition || 'i < 10';
            const upd = node.update || 'i++';
            const children = (node.children || []).map(c => generateNode(c, indent + 1)).join('\n');
            return `${pad}for (${init}; ${cond}; ${upd}) {\n${children}\n${pad}}`;
        }
        case 'print': {
            const val = node.value !== undefined ? node.value : '"Hello World"';
            return `${pad}System.out.println(${val});`;
        }
        default:
            return `${pad}// Unknown: ${node.type}`;
    }
}

export function generate(ast) {
    if (!ast) return '';
    return generateNode(ast, 0);
}
