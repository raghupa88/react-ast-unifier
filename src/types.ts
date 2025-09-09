export type Language = "js" | "ts";
export type JSXKind = "jsx" | "tsx" | "none";


export type ComponentKind =
  | "function"
  | "arrow"
  | "class"
  | "forwardRef"
  | "memo"
  | "hoc";


export interface PropInfo {
  name: string;
  type?: string; // TS type or JSDoc inferred text
  required?: boolean;
  defaultValue?: string; // textual default representation
  description?: string; // from JSDoc/propTypes descriptions
}


export interface ComponentInfo {
  id: string; // stable id (path + export name)
  filePath: string;
  exportName: string; // named or default
  displayName?: string; // heuristics / component.name
  kind: ComponentKind;
  language: Language;
  jsx: JSXKind;
  props: PropInfo[];
  examples?: string[]; // small JSX snippets
  doc?: string; // top-of-file or JSDoc summary
}


export interface ExtractOptions {
  includeSnippets?: boolean; // include short JSX snippets
  snippetMaxLength?: number; // default 240 chars
  preferTS?: boolean; // rely on TS type checker when available
}


export interface JsonlRecord {
  id: string;
  type: "component" | "props" | "example" | "doc";
  component?: string; // displayName/exportName
  filePath: string;
  content: string; // natural-language payload for embeddings
  meta?: Record<string, unknown>;
}