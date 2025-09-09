import { parse } from "@swc/core";

export async function parseWithSwc(code: string, filename: string) {
  return parse(code, { isModule: true, syntax: filename.endsWith("x") ? "typescript" : filename.endsWith(".ts") ? "typescript" : "ecmascript", tsx: filename.endsWith(".tsx"), jsx: filename.endsWith(".jsx") });
}