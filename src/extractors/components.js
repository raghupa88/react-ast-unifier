/**
 * Extract React components (function, arrow function, class components).
 * Works on Babel/TS ASTs.
 */
function extractComponents(ast, code) {
  const components = [];

  function isJSXReturn(body) {
    if (!body) return false;
    if (body.type === 'JSXElement') return true;
    if (body.type === 'BlockStatement') {
      const ret = body.body.find((n) => n.type === 'ReturnStatement');
      return ret && ret.argument && ret.argument.type === 'JSXElement';
    }
    return false;
  }

  // Traverse top-level AST nodes
  ast.program.body.forEach((node) => {
    // function MyComponent() { return <div /> }
    if (node.type === 'FunctionDeclaration') {
      if (isJSXReturn(node.body)) {
        components.push({
          name: node.id?.name,
          type: 'FunctionDeclaration',
        });
      }
    }

    // const MyComponent = () => <div />
    if (
      node.type === 'VariableDeclaration' &&
      node.declarations
    ) {
      node.declarations.forEach((decl) => {
        if (
          decl.init &&
          (decl.init.type === 'ArrowFunctionExpression' ||
            decl.init.type === 'FunctionExpression')
        ) {
          if (isJSXReturn(decl.init.body)) {
            components.push({
              name: decl.id?.name,
              type: decl.init.type === 'ArrowFunctionExpression' ? 'ArrowFunction' : 'FunctionExpression',
            });
          }
        }
      });
    }

    // class MyComponent extends React.Component {}
    if (
      node.type === 'ClassDeclaration' &&
      node.superClass &&
      (node.superClass.name === 'Component' ||
        node.superClass.name === 'PureComponent' ||
        node.superClass.type === 'MemberExpression')
    ) {
      components.push({
        name: node.id?.name,
        type: 'ClassComponent',
      });
    }
  });

  return components;
}

module.exports = { extractComponents };