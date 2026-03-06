/**
 * codeGenerator.js
 * Converts a JSON AST node tree into Java source code.
 */

function generateNode(node, indent = 0) {
  const pad = '    '.repeat(indent);
  const childPad = '    '.repeat(indent + 1);

  if (!node || !node.type) return '';

  switch (node.type) {
    case 'class': {
      const children = (node.children || []).map(c => generateNode(c, indent + 1)).join('\n');
      return `${pad}public class ${node.name || 'Untitled'} {\n${children}\n${pad}}`;
    }

    case 'main': {
      const children = (node.children || []).map(c => generateNode(c, indent + 1)).join('\n');
      return `${pad}public static void main(String[] args) {\n${children}\n${pad}}`;
    }

    case 'method': {
      const returnType = node.returnType || 'void';
      const children = (node.children || []).map(c => generateNode(c, indent + 1)).join('\n');
      return `${pad}public static ${returnType} ${node.name || 'myMethod'}() {\n${children}\n${pad}}`;
    }

    case 'variable': {
      const datatype = node.datatype || 'String';
      const name = node.name || 'myVar';
      const value = node.value !== undefined && node.value !== ''
        ? node.value
        : (datatype === 'String' ? '""' : '0');
      return `${pad}${datatype} ${name} = ${value};`;
    }

    // case 'if': {
    //   const condition = node.condition || 'true';
    //   const thenChildren = (node.children || []).map(c => generateNode(c, indent + 1)).join('\n');
    //   const elseChildren = (node.elseChildren || []).map(c => generateNode(c, indent + 1)).join('\n');
    //   let code = `${pad}if (${condition}) {\n${thenChildren}\n${pad}}`;
    //   if (elseChildren.trim()) {
    //     code += ` else {\n${elseChildren}\n${pad}}`;
    //   }
    //   return code;
    // }

    case 'if': {
  const condition = node.condition || 'true';

  const thenChildren = (node.children || [])
    .map(c => generateNode(c, indent + 1))
    .join('\n');

  let code = `${pad}if (${condition}) {\n${thenChildren}\n${pad}}`;

  // else if blocks
  if (Array.isArray(node.elseIf)) {
    for (const elseIf of node.elseIf) {
      const elseIfChildren = (elseIf.children || [])
        .map(c => generateNode(c, indent + 1))
        .join('\n');

      code += ` else if (${elseIf.condition || 'true'}) {\n${elseIfChildren}\n${pad}}`;
    }
  }

  // else block - show if it exists (even if empty)
  if (node.elseChildren) {
    const elseChildren = (node.elseChildren || [])
      .map(c => generateNode(c, indent + 1))
      .join('\n');

    code += ` else {\n${elseChildren}\n${pad}}`;
  }

  return code;
}

    case 'for': {
      const init = node.init || 'int i = 0';
      const condition = node.condition || 'i < 10';
      const update = node.update || 'i++';
      const children = (node.children || []).map(c => generateNode(c, indent + 1)).join('\n');
      return `${pad}for (${init}; ${condition}; ${update}) {\n${children}\n${pad}}`;
    }

    case 'print': {
      const value = node.value !== undefined ? node.value : '"Hello World"';
      return `${pad}System.out.println(${value});`;
    }

    default:
      return `${pad}// Unknown node type: ${node.type}`;
  }
}

function generate(ast) {
  if (!ast) return '';
  return generateNode(ast, 0);
}

module.exports = { generate };
