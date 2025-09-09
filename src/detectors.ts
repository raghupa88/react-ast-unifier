import traverse from "@babel/traverse";
import * as t from "@babel/types";

export interface DetectedComponent {
  exportName: string; // named or default
  kind: "function" | "arrow" | "class" | "forwardRef" | "memo" | "hoc";
  node: t.Node; // to compute ranges/snippets later
}

export function detectComponents(ast: t.File): DetectedComponent[] {
  const results: DetectedComponent[] = [];

  traverse(ast, {
    ExportNamedDeclaration(path) {
      // export const Foo = () => <div/>;
      const decl = path.node.declaration;
      if (decl && decl.type === "VariableDeclaration") {
        for (const d of decl.declarations) {
          if (t.isIdentifier(d.id) && d.init) {
            const name = d.id.name;
            const k = classifyInitAsComponentKind(d.init);
            if (k) results.push({ exportName: name, kind: k, node: d.init });
          }
        }
      }
      // export function Foo() { return <div/> }
      if (decl && decl.type === "FunctionDeclaration" && decl.id) {
        if (returnsJSX(decl.body)) results.push({ exportName: decl.id.name, kind: "function", node: decl });
      }
    },
    ExportDefaultDeclaration(path) {
      const decl = path.node.declaration;
      if (t.isIdentifier(decl)) {
        // default export identifier - we’ll try to find its declaration elsewhere (best-effort)
        // handled via second pass if needed
      } else if (decl) {
        const k = classifyInitAsComponentKind(decl as t.Expression);
        if (k) results.push({ exportName: "default", kind: k, node: decl });
      }
    },
    // class components: export class Foo extends React.Component {}
    ExportNamedDeclaration_class(path) {
      const decl = path.node.declaration as t.Declaration | null;
      if (decl && decl.type === "ClassDeclaration" && decl.id) {
        if (extendsReactComponent(decl)) results.push({ exportName: decl.id.name, kind: "class", node: decl });
      }
    },
  } as any);

  return results;
}

function returnsJSX(body: t.BlockStatement): boolean {
  const ret = body.body.find((n) => t.isReturnStatement(n) && (t.isJSXElement(n.argument) || t.isJSXFragment(n.argument)));
  return Boolean(ret);
}

function classifyInitAsComponentKind(expr: t.Expression): DetectedComponent["kind"] | null {
  // Arrow or function expression returning JSX
}