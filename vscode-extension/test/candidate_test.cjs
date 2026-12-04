// Checks which text under the pointer counts as a Hub model id, with a stand-in for the vscode module.
const Module = require("module");
const orig = Module._load;
Module._load = function (req, ...rest) {
  if (req === "vscode") return { Range: class { constructor(a, b, c, d) { this.start = { line: a, character: b }; this.end = { line: c, character: d }; } } };
  return orig.call(this, req, ...rest);
};
const { candidateAt } = require("../extension.js");
const cases = [
  ['model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-32B")', 50, "Qwen/Qwen3-32B"],
  ["vllm serve meta-llama/Llama-3.1-8B-Instruct --tp 2", 15, "meta-llama/Llama-3.1-8B-Instruct"],
  ["base_model: mistralai/Mistral-Small-3.2-24B-Instruct-2506", 20, "mistralai/Mistral-Small-3.2-24B-Instruct-2506"],
  ["see https://huggingface.co/Qwen/Qwen3-0.6B for details", 30, "Qwen/Qwen3-0.6B"],
  ["see https://huggingface.co/datasets/foo/bar", 32, null],
  ["huggingface.co/Qwen/Qwen3-32B", 25, "Qwen/Qwen3-32B"],
  ["hf.co/unsloth/gemma-3-27b-it-GGUF", 12, "unsloth/gemma-3-27b-it-GGUF"],
  ['import x from "./src/app"', 20, null],
  ["cd /usr/local/bin", 8, null],
  ['open("data/train.json")', 10, null],
  ["ratio 3/4 of it", 7, null],
  ["path a/b/c here", 6, null],
  ['tok = AutoTokenizer.from_pretrained("google/gemma-3-4b-it")  # comment', 3, null],
];
let bad = 0;
for (const [line, ch, want] of cases) {
  const got = candidateAt(line, ch);
  const id = got ? got.id : null;
  const ok = id === want;
  if (!ok) bad++;
  console.log(ok ? "ok  " : "FAIL", JSON.stringify(line), ch, "->", id);
}
process.exit(bad ? 1 : 0);
