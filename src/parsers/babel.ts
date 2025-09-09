import * as parser from "@babel/parser";
import traverse, { NodePath } from "@babel/traverse";
import * as t from "@babel/types";
import { JSXKind, Language } from "../types.js";

export function detectLangAndJSX(filePath: string, code: string): { language: Language; jsx: JSXKind } {
  const lower = filePath.toLowerCase();
  if (lower.endsWith(".tsx")) return { language: "ts", jsx: "tsx" };
  if (lower.endsWith(".ts")) return { language: "ts", jsx: "none" };
  if (lower.endsWith(".jsx")) return { language: "js", jsx: "jsx" };
  return { language: "js", jsx: code.includes("<") ? "jsx" : "none" };
}

export function parseWithBabel(code: string, language: Language, jsx: JSXKind) {
  const plugins: parser.ParserPlugin[] = ["classProperties", "classPrivateProperties", "classPrivateMethods", "optionalChaining", "nullishCoalescingOperator", "decorators-legacy", "topLevelAwait", "exportDefaultFrom", "exportNamespaceFrom", "dynamicImport"];
  if (jsx !== "none") plugins.push("jsx");
  if (language === "ts") plugins.push("typescript");
  return parser.parse(code, { sourceType: "module", plugins });
}

export function findDefaultExportObject(path: NodePath<t.ExportDefaultDeclaration>): t.ObjectExpression | null {
  const decl = path.node.declaration;
  if (t.isObjectExpression(decl)) return decl;
  return null;
}

export function getObjectPropString(obj: t.ObjectExpression, key: string): string | undefined {
  const prop = obj.properties.find((p) => t.isObjectProperty(p) && t.isIdentifier(p.key) && p.key.name === key) as t.ObjectProperty | undefined;
  if (!prop) return undefined;
  if (t.isStringLiteral(prop.value)) return prop.value.value;
  return undefined;
}