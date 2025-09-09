/**
 * Extract props using TS Compiler API (preferred)
 * and fallback to propTypes/defaultProps for JS files.
 */
const ts = require('typescript');

function extractPropsFromTS(filePath, sourceText) {
  const program = ts.createProgram([filePath], { jsx: ts.JsxEmit.React });
  const checker = program.getTypeChecker();
  const sourceFile = program.getSourceFile(filePath);
  const props = [];

  function serializeSymbol(symbol) {
    return {
      name: symbol.getName(),
      type: checker.typeToString(
        checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration)
      ),
      doc: ts.displayPartsToString(symbol.getDocumentationComment(checker)),
    };
  }

  ts.forEachChild(sourceFile, (node) => {
    if (
      ts.isFunctionDeclaration(node) ||
      ts.isVariableStatement(node) ||
      ts.isClassDeclaration(node)
    ) {
      if (node.name || node.declarationList) {
        const symbol = checker.getSymbolAtLocation(node.name || node);
        if (symbol) {
          const type = checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration);
          type.getProperties().forEach((prop) => {
            props.push(serializeSymbol(prop));
          });
        }
      }
    }
  });

  return props;
}

// TODO: add propTypes parsing for JS
function extractPropsFromJS(ast) {
  // Simple stub: Look for assignment of defaultProps or propTypes
  // Can be extended using Babel traverse
  return [];
}

module.exports = { extractPropsFromTS, extractPropsFromJS };
