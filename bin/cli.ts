#!/usr/bin/env node
import { run } from "../src/index.js";

const [, , inputGlob, outputFile] = process.argv;

if (!inputGlob || !outputFile) {
  console.error("Usage: react-ast-rag '<glob>' output.jsonl");
  process.exit(1);
}

run(inputGlob, outputFile)
  .then(() => {
    console.log(`✅ Extraction complete. JSONL written to ${outputFile}`);
  })
  .catch((err) => {
    console.error("❌ Error:", err);
    process.exit(1);
  });

// bash cmd: chmod +x bin/cli.js
