/**
 * Extract inline JSX examples (e.g. return <Button />).
 * Useful for generating RAG usage examples.
 */
function extractExamples(ast, code) {
  const examples = [];

  function getReturnJSX(body) {
    if (body.type === 'JSXElement') {
      return code.slice(body.start, body.end);
    }
    if (body.type === 'BlockStatement') {
      const ret = body.body.find((n) => n.type === 'ReturnStatement');
      if (ret?.argument?.type === 'JSXElement') {
        return code.slice(ret.argument.start, ret.argument.end);
      }
    }
    return null;
  }

  ast.program.body.forEach((node) => {
    if (node.type === 'FunctionDeclaration') {
      const jsx = getReturnJSX(node.body);
      if (jsx) {
        examples.push({ component: node.id?.name, example: jsx });
      }
    }

    if (node.type === 'VariableDeclaration') {
      node.declarations.forEach((decl) => {
        if (
          decl.init &&
          (decl.init.type === 'ArrowFunctionExpression' ||
            decl.init.type === 'FunctionExpression')
        ) {
          const jsx = getReturnJSX(decl.init.body);
          if (jsx) {
            examples.push({ component: decl.id?.name, example: jsx });
          }
        }
      });
    }
  });

  return examples;
}

module.exports = { extractExamples };
