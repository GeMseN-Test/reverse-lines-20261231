// Reverse the lines of a file, byte for byte.
// Brief mode: node main.ts <input-path> writes reversed lines to stdout.
// Grader mode (no argument): every /input/<id>.in becomes /output/<id>.out.
// Lines split on \n only; \r, BOM and every other byte stay inside their line,
// so invalid UTF-8 also survives untouched (no string decoding anywhere).
// A trailing \n ends the last line, it does not add an empty one;
// "a\n\n" is lines ["a", ""] and reverses to "\na\n".
// Empty input produces empty output; otherwise each output line ends in \n,
// including a final line that had no newline in the input.
const fs = require("node:fs");
const path = require("node:path");

function reversed(data) {
  if (data.length === 0) return Buffer.alloc(0);
  const lines = [];
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      lines.push(data.subarray(start, i));
      start = i + 1;
    }
  }
  if (start < data.length) lines.push(data.subarray(start));
  lines.reverse();
  const parts = [];
  for (const line of lines) {
    parts.push(line, Buffer.from([10]));
  }
  return Buffer.concat(parts);
}

const arg = process.argv[2];
if (arg) {
  process.stdout.write(reversed(fs.readFileSync(arg)));
} else {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  fs.mkdirSync(outputDir, { recursive: true });
  for (const name of fs.readdirSync(inputDir).sort()) {
    if (!name.endsWith(".in")) continue;
    const data = fs.readFileSync(path.join(inputDir, name));
    const out = path.join(outputDir, name.slice(0, -3) + ".out");
    fs.writeFileSync(out, reversed(data), { mode: 0o644 });
    fs.chmodSync(out, 0o644);
  }
}
