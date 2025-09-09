import ts from "typescript";

export interface TSProgramContext {
  program: ts.Program;
  checker: ts.TypeChecker;
}

export function createTSProgram(files: string[], compilerOptions?: ts.CompilerOptions): TSProgramContext {
  const options: ts.CompilerOptions = {
    jsx: ts.JsxEmit.ReactJSX,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ES2022,
    strict: true,
    skipLibCheck: true,
    ...(compilerOptions || {}),
  };
  const host = ts.createCompilerHost(options, true);
  const program = ts.createProgram(files, options, host);
  const checker = program.getTypeChecker();
  return { program, checker };
}

export function typeToString(checker: ts.TypeChecker, type: ts.Type): string {
  return checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseFullyQualifiedType | ts.TypeFormatFlags.WriteArrowStyleSignature);
}