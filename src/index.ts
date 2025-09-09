import fs from "fs-extra";
import glob from "glob";
import { parseWithBabel } from "./parsers/babel.js";
import { parseWithTS } from "./parsers/ts.js";
import { parseWithSWC } from "./parsers/swc.js";
import { extractComponents } from "./extractors/components.js";
import { extractPropsFromTS, extractPropsFromJS } from "./extractors/props.js";
import { extractExamples } from "./extractors/examples.js";

export async function processFile(filePath: string) {
  const code = fs.readFileSync(filePath, "utf8");

  let ast: any;
  try {
    ast = parseWithBabel(code);
  } catch {
    try {
      ast = parseWithTS(filePath, code);
    } catch {
      ast = await parseWithSWC(code);
    }
  }

  const components = extractComponents(ast, code);
  const props = filePath.endsWith(".tsx")
    ? extractPropsFromTS(filePath, code)
    : extractPropsFromJS(ast, code);
  const examples = extractExamples(ast, code);

  return { filePath, components, props, examples };
}

export async function run(inputGlob: string, outputFile: string) {
  const files = glob.sync(inputGlob);
  const entries: string[] = [];

  for (const filePath of files) {
    const result = await processFile(filePath);

    result.components.forEach((c) => {
      entries.push(
        JSON.stringify({
          id: `${c.name}-component`,
          type: "component",
          file: filePath,
          data: c
        })
      );
    });

    result.props.forEach((p) => {
      entries.push(
        JSON.stringify({
          id: `${p.name}-prop`,
          type: "prop",
          file: filePath,
          data: p
        })
      );
    });

    result.examples.forEach((e) => {
      entries.push(
        JSON.stringify({
          id: `${e.component}-example`,
          type: "example",
          file: filePath,
          data: e
        })
      );
    });
  }

  fs.writeFileSync(outputFile, entries.join("\n"), "utf8");
}
