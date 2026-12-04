// Runs provideHover and the command's answer path against a stand-in vscode module and a recorded API answer.
const Module = require("module");
const fs = require("fs");
const path = require("path");
let registered = null;
class Range { constructor(a, b, c, d) { this.start = { line: a, character: b }; this.end = { line: c, character: d }; } }
class MarkdownString { constructor() { this.value = ""; } appendMarkdown(s) { this.value += s; return this; } }
class Hover { constructor(md, range) { this.contents = md; this.range = range; } }
const vscodeStub = {
  Range, MarkdownString, Hover,
  workspace: { getConfiguration: () => ({ get: (_k, d) => d }) },
  languages: { registerHoverProvider: (_sel, p) => { registered = p; return { dispose() {} }; } },
  commands: { registerCommand: () => ({ dispose() {} }) },
};
const orig = Module._load;
Module._load = function (req, ...rest) { return req === "vscode" ? vscodeStub : orig.call(this, req, ...rest); };
const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, "../../browser-extension/test/answer-qwen3-32b.json"), "utf8"));
const asked = [];
global.fetch = async (url) => {
  asked.push(url);
  if (url.includes("Qwen%2FQwen3-32B")) return { ok: true, status: 200, json: async () => fixture };
  return { ok: false, status: 404, json: async () => ({}) };
};
const ext = require("../extension.js");
ext.activate({ subscriptions: [] });
const doc = (line, above = []) => { const all = [...above, line]; return { lineAt: (i) => ({ text: all[i] ?? "" }) }; };
(async () => {
  let bad = 0;
  const h = await registered.provideHover(doc('m = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-32B")', ["import torch", "", "", ""]), { line: 4, character: 48 });
  const md = h && h.contents.value;
  const checks = [
    ["hover returned", !!h],
    ["range on the id", h && h.range.start.character === 42 && h.range.end.character === 56 && h.range.start.line === 4],
    ["asks with src=vscode", asked[0] && asked[0].includes("src=vscode")],
    ["table header", md && md.includes("| Precision | GPU memory | Cheapest setup that holds it |")],
    ["paying rent link", md && md.includes("A100 80GB at Vast.ai, $0.79/h · [Rent](https://fastgpu.co/go/vast?gpu=a100-80gb&src=ext-hf)")],
    ["multi-card setup", md && md.includes("2x RTX 3090 at Vast.ai, $0.19/h")],
    ["breakdown link", md && md.includes("[Full breakdown on fastgpu.co](https://fastgpu.co/vram-calculator/Qwen/Qwen3-32B")],
    ["disclosure", md && md.includes("Rent links pay FastGPU a referral fee")],
  ];
  const none = await registered.provideHover(doc('open("./src/app")'), { line: 0, character: 10 });
  checks.push(["path gives no hover and no request", none === undefined && asked.length === 1]);
  const notModel = await registered.provideHover(doc("model_id = 'someorg/not-a-thing'"), { line: 0, character: 16 });
  const again = await registered.provideHover(doc("model_id = 'someorg/not-a-thing'"), { line: 0, character: 16 });
  checks.push(["unknown id asked once, no hover", notModel === undefined && again === undefined && asked.length === 2]);
  const cached = await registered.provideHover(doc('    "Qwen/Qwen3-32B",', ["MODELS = ["]), { line: 1, character: 8 });
  checks.push(["answer kept, not asked again (context from the line above)", !!cached && asked.length === 2]);
  const teamName = await registered.provideHover(doc('owner = "acme/billing-service"'), { line: 0, character: 15 });
  checks.push(["a team/project name on a non-model line is never sent", teamName === undefined && asked.length === 2]);
  const address = await registered.provideHover(doc("# see huggingface.co/Qwen/Qwen3-32B"), { line: 0, character: 30 });
  checks.push(["a Hub address counts on any line", !!address && asked.length === 2]);
  const yaml = await registered.provideHover(doc("    - Qwen/Qwen3-32B", ["base_model:", "  options:"]), { line: 2, character: 10 });
  checks.push(["a config list under a model key", !!yaml]);
  for (const [name, ok] of checks) { if (!ok) bad++; console.log(ok ? "ok  " : "FAIL", name); }
  if (bad) console.log(md);
  process.exit(bad ? 1 : 0);
})();
