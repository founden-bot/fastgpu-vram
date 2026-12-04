// FastGPU for VS Code and Cursor: hover a Hugging Face model id in your code (a from_pretrained("..."), a
// `vllm serve ...` line, a model: field in a config) and see the GPU memory it needs at each precision and the
// cheapest cloud GPU setup that holds it, priced live by FastGPU (https://fastgpu.co).
//
// It reads one keyless endpoint, https://fastgpu.co/api/v1/model-fit?model=<org>/<name>&src=vscode, for the id under
// the pointer and nothing else: no telemetry, no account, no file contents sent. It asks only about an id on a line that
// reads like model code (or a huggingface.co address), so an import path or a team/project name never leaves the editor. Answers are kept for 10 minutes, and an
// id the Hub does not know is remembered as such, so a path that only looks like an id is asked about once.
"use strict";

const vscode = require("vscode");

const API = "https://fastgpu.co/api/v1/model-fit";
const KEEP_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 6000;

// org/name, with an optional huggingface.co or hf.co address in front of it.
const ID = /((?:https?:\/\/)?(?:www\.)?(?:huggingface\.co|hf\.co)\/)?([A-Za-z0-9][A-Za-z0-9._-]{0,95})\/([A-Za-z0-9][A-Za-z0-9._-]{0,95})/g;
// First parts of a Hub address that are not an organisation or a user.
const NOT_AN_ORG = new Set([
  "models", "datasets", "spaces", "docs", "blog", "api", "settings", "organizations", "collections", "papers",
  "pricing", "join", "login", "new", "tasks", "learn", "posts", "chat", "enterprise", "search",
]);
// A name ending like a file is a path, not a model.
const FILE_END = /\.(py|ipynb|js|mjs|cjs|ts|tsx|jsx|json|jsonl|ya?ml|toml|md|txt|csv|tsv|sh|html?|css|png|jpe?g|gif|svg|lock|cfg|ini|env|log|safetensors|bin|gguf|pt|pth|ckpt|onnx|zip|tar|gz)$/i;

// Words that say a line (or the few above it) is about a model, so an id-shaped string there is worth asking about.
// Anything else (an import path, a folder, a "team/project" name) is never sent anywhere.
const MODEL_CONTEXT = /model|pretrained|hugging ?face|hf\.co|hf_|hub|repo_?id|checkpoint|vllm|sglang|serve|ollama|llama|pipeline|tokenizer|lora|adapter|quant|gguf|awq|weights|transformers|diffusers|mlx/i;

function aboutAModel(document, line, viaAddress) {
  if (viaAddress) return true;
  for (let i = line; i >= Math.max(0, line - 3); i--) {
    if (MODEL_CONTEXT.test(document.lineAt(i).text)) return true;
  }
  return false;
}

const cache = new Map(); // id -> { at, answer } (answer null: not a model the Hub knows)

function candidateAt(line, character) {
  ID.lastIndex = 0;
  let m;
  while ((m = ID.exec(line))) {
    const start = m.index;
    const end = start + m[0].length;
    if (character < start || character > end) continue;
    const viaAddress = Boolean(m[1]);
    const org = m[2];
    const name = m[3];
    if (NOT_AN_ORG.has(org.toLowerCase()) || FILE_END.test(name)) return null;
    if (!viaAddress) {
      const before = line[start - 1] || "";
      const after = line[end] || "";
      // Part of a longer path (./src/app, /usr/local, a/b/c) rather than an id on its own.
      if (before === "/" || before === "." || before === "~" || before === "\\" || after === "/" || after === "\\") return null;
      if (/^\d+$/.test(org) && /^\d+$/.test(name)) return null; // a fraction or a date, not an id
    }
    return { id: `${org}/${name}`, viaAddress, range: new vscode.Range(0, start, 0, end) };
  }
  return null;
}

async function ask(id) {
  const kept = cache.get(id);
  if (kept && Date.now() - kept.at < KEEP_MS) return kept.answer;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API}?model=${encodeURIComponent(id)}&src=vscode`, { signal: ctrl.signal });
    if (res.status === 404 || res.status === 400 || res.status === 422) {
      cache.set(id, { at: Date.now(), answer: null });
      return null;
    }
    if (!res.ok) return undefined; // the service is busy or down: ask again next time
    const answer = await res.json();
    cache.set(id, { at: Date.now(), answer });
    return answer;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

function money(usd) {
  return `$${Number(usd).toFixed(2)}/h`;
}

function setupText(s) {
  return `${s.gpu_count > 1 ? `${s.gpu_count}x ` : ""}${s.gpu} at ${s.provider_label}, ${money(s.usd_hr)}`;
}

function cell(text) {
  return String(text).replace(/\|/g, "\\|");
}

function hoverFor(answer) {
  const md = new vscode.MarkdownString(undefined, true);
  md.supportHtml = false;
  md.isTrusted = false;
  md.appendMarkdown(`**${cell(answer.model)}** · GPU to run it (FastGPU, live cloud prices)\n\n`);
  md.appendMarkdown("| Precision | GPU memory | Cheapest setup that holds it |\n|---|---|---|\n");
  for (const row of answer.rows || []) {
    const mem = row.vram_gb == null ? "n/a" : `${row.vram_gb} GB`;
    let where;
    if (row.rent) where = `${cell(setupText(row.rent))} · [Rent](${row.rent.rent_url})`;
    else if (row.cheapest) where = `[${cell(setupText(row.cheapest))}](${answer.page_url})`;
    else if (row.multi_node) where = `more than one machine (${row.multi_node.gpu_count_needed ?? "several"}x ${cell(row.multi_node.gpu)})`;
    else where = "no listed setup holds it";
    md.appendMarkdown(`| ${cell(row.label)} | ${mem} | ${where} |\n`);
  }
  md.appendMarkdown(
    `\n[Full breakdown on fastgpu.co](${answer.page_url}): longer context, many requests at once, fine-tuning, every cloud that fits.\n\n`,
  );
  md.appendMarkdown(`_Inference at ${answer.context_tokens ?? 4096} tokens of context. Rent links pay FastGPU a referral fee; the price is the cloud's own._`);
  return md;
}

const provider = {
  async provideHover(document, position) {
    if (!vscode.workspace.getConfiguration("fastgpu").get("hover.enabled", true)) return undefined;
    const lineText = document.lineAt(position.line).text;
    if (lineText.length > 2000) return undefined;
    const hit = candidateAt(lineText, position.character);
    if (!hit || !aboutAModel(document, position.line, hit.viaAddress)) return undefined;
    const answer = await ask(hit.id);
    if (!answer || !Array.isArray(answer.rows) || answer.rows.length === 0) return undefined;
    const range = new vscode.Range(position.line, hit.range.start.character, position.line, hit.range.end.character);
    return new vscode.Hover(hoverFor(answer), range);
  },
};

async function lookup() {
  const editor = vscode.window.activeTextEditor;
  let guess = "";
  if (editor) {
    const sel = editor.document.getText(editor.selection).trim();
    if (sel) guess = sel;
    else {
      const p = editor.selection.active;
      const hit = candidateAt(editor.document.lineAt(p.line).text, p.character);
      if (hit) guess = hit.id;
    }
  }
  const input = await vscode.window.showInputBox({
    title: "FastGPU: GPU for a Hugging Face model",
    prompt: "A model id on the Hub, like Qwen/Qwen3-32B, or its huggingface.co address",
    value: guess,
  });
  if (!input) return;
  const id = input.trim().replace(/^https?:\/\/(www\.)?(huggingface\.co|hf\.co)\//i, "").replace(/\/+$/, "");
  const answer = await vscode.window.withProgress(
    { location: vscode.ProgressLocation.Notification, title: `Pricing ${id} on cloud GPUs` },
    () => ask(id),
  );
  if (answer === null) {
    vscode.window.showWarningMessage(`${id} is not a model FastGPU can read on the Hugging Face Hub.`);
    return;
  }
  if (!answer) {
    vscode.window.showWarningMessage("FastGPU could not be reached. Try again in a moment.");
    return;
  }
  const items = (answer.rows || []).map((row) => {
    const s = row.rent || row.cheapest;
    return {
      label: `${row.label}${row.vram_gb == null ? "" : `: ${row.vram_gb} GB`}`,
      description: s ? setupText(s) : row.multi_node ? "more than one machine" : "no listed setup holds it",
      detail: row.rent ? "Rent it (opens the cloud through FastGPU)" : "See it on fastgpu.co",
      url: row.rent ? row.rent.rent_url : answer.page_url,
    };
  });
  items.push({ label: "Full breakdown on fastgpu.co", description: answer.name || answer.model, url: answer.page_url });
  const pick = await vscode.window.showQuickPick(items, {
    title: `${answer.model}: GPU to run it, live prices`,
    placeHolder: "Rent links pay FastGPU a referral fee; the price is the cloud's own",
  });
  if (pick && pick.url) vscode.env.openExternal(vscode.Uri.parse(pick.url));
}

function activate(context) {
  const languages = [
    "python", "javascript", "typescript", "javascriptreact", "typescriptreact", "yaml", "json", "jsonc", "toml",
    "markdown", "shellscript", "dockerfile", "go", "rust", "julia", "r", "plaintext",
  ];
  const selector = languages.map((language) => ({ language }));
  context.subscriptions.push(vscode.languages.registerHoverProvider(selector, provider));
  context.subscriptions.push(vscode.commands.registerCommand("fastgpu.lookup", lookup));
}

function deactivate() {}

module.exports = { activate, deactivate, candidateAt, aboutAModel };
