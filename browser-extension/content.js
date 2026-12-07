/*
 * FastGPU for Hugging Face: on a Hugging Face model page, how much GPU memory the model needs and the cheapest cloud
 * GPU setup that runs it, priced live by FastGPU (https://fastgpu.co).
 *
 * It reads one thing from the page, the model id in the address (org/name), and asks FastGPU's public API
 * (https://fastgpu.co/api/v1/model-fit) about it: no account, no cookies, nothing else from the page or the browser.
 * The answer is drawn in a shadow root, so the page's styles and ours never mix. Rent links open the cloud through
 * FastGPU's counted redirect; the panel's foot carries the one partner-link line.
 */
(function () {
  "use strict";

  var SITE = "https://fastgpu.co";
  var API = SITE + "/api/v1/model-fit";
  var HOST_ID = "fastgpu-model-fit";

  // First path segments that are Hugging Face's own sections, never an organisation or a user that owns models.
  var RESERVED = {
    datasets: 1, spaces: 1, docs: 1, blog: 1, papers: 1, collections: 1, settings: 1, organizations: 1, models: 1,
    join: 1, login: 1, logout: 1, pricing: 1, enterprise: 1, learn: 1, posts: 1, chat: 1, tasks: 1, api: 1, oauth: 1,
    new: 1, "new-dataset": 1, "new-space": 1, notifications: 1, changelog: 1, terms: 1, privacy: 1, inference: 1,
    "inference-endpoints": 1, "inference-api": 1, huggingface: 1, search: 1, welcome: 1, jobs: 1, careers: 1, brand: 1,
    "code-of-conduct": 1, "content-guidelines": 1, team: 1, static: 1, front: 1, "front-static": 1, avatars: 1,
    billing: 1, storage: 1, "hf-hub": 1, mcp: 1, "sql-console": 1, leaderboards: 1, daily_papers: 1, events: 1,
  };
  // Pages of a model repo the panel shows on: the card itself, its files and its discussions.
  var REPO_TABS = { tree: 1, blob: 1, discussions: 1, commits: 1 };
  var NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,95}$/;

  var shownFor = null; // the repo id the panel on the page answers
  var answers = {}; // repo id -> answer, null while asked, false when there is none

  function repoOf(pathname) {
    var parts = pathname.split("/").filter(Boolean);
    if (parts.length < 2 || RESERVED[parts[0]]) return null;
    if (parts.length > 2 && !REPO_TABS[parts[2]]) return null;
    if (!NAME_RE.test(parts[0]) || !NAME_RE.test(parts[1])) return null;
    return parts[0] + "/" + parts[1];
  }

  function money(n) {
    if (typeof n !== "number" || !isFinite(n)) return "";
    return "$" + (n >= 100 ? Math.round(n).toLocaleString("en-US") : n.toFixed(2)) + "/h";
  }
  function gb(n) {
    if (typeof n !== "number" || !isFinite(n)) return "";
    return (n >= 100 ? Math.round(n).toLocaleString("en-US") : String(Math.round(n * 10) / 10)) + " GB";
  }
  function setupText(s) {
    return (s.gpu_count > 1 ? s.gpu_count + "x " : "") + s.gpu;
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "text") node.textContent = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (c) node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }
  function link(href, text, cls) {
    return el("a", { href: href, target: "_blank", rel: "noopener", class: cls || "", text: text });
  }

  var CSS = [
    ":host{all:initial}",
    ".card{font:13px/1.45 ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#1f2937;background:#fff;",
    "border:1px solid #dbe6f7;border-radius:10px;padding:12px 12px 10px;box-shadow:0 1px 2px rgba(16,24,40,.05);margin:0 0 16px}",
    ".float{position:fixed;right:16px;bottom:16px;z-index:2147483000;width:320px;max-width:calc(100vw - 32px);max-height:70vh;overflow:auto;",
    "margin:0;box-shadow:0 8px 24px rgba(16,24,40,.18)}",
    ".head{display:flex;align-items:center;gap:8px;margin-bottom:8px}",
    ".logo{width:18px;height:18px;border-radius:5px;background:rgba(38,132,255,.12);display:inline-flex;align-items:center;justify-content:center;flex:none}",
    ".logo svg{width:12px;height:12px}",
    ".title{font-weight:600;flex:1;min-width:0}",
    ".x{all:unset;cursor:pointer;color:#6b7280;font-size:16px;line-height:1;padding:0 2px}",
    ".x:focus-visible,a:focus-visible,.pill:focus-visible{outline:2px solid #2684FF;outline-offset:2px;border-radius:4px}",
    ".lead{background:#f4f8ff;border-radius:8px;padding:8px 10px;margin-bottom:6px}",
    ".need{font-size:12px;color:#4b5563}",
    ".need b{color:#111827;font-size:15px}",
    ".setup{margin-top:2px}",
    ".rent{display:inline-block;margin-top:6px;background:#2684FF;color:#fff !important;text-decoration:none;font-weight:600;",
    "padding:5px 10px;border-radius:6px}",
    ".rent:hover{background:#1a6fe0}",
    ".row{display:flex;justify-content:space-between;gap:8px;padding:5px 2px;border-top:1px solid #eef2f7;font-size:12px}",
    ".row .k{color:#4b5563;white-space:nowrap}",
    ".row .v{text-align:right}",
    "a{color:#1a6fe0}",
    ".more{display:block;margin-top:8px;font-size:12px}",
    ".foot{margin-top:6px;font-size:11px;color:#6b7280}",
    ".pill{all:unset;cursor:pointer;position:fixed;right:16px;bottom:16px;z-index:2147483000;display:flex;align-items:center;gap:6px;",
    "font:600 12px/1 ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#fff;background:#2684FF;",
    "padding:9px 12px;border-radius:999px;box-shadow:0 6px 18px rgba(16,24,40,.22)}",
    "@media (prefers-color-scheme:dark){.card{background:#0f172a;color:#e5e7eb;border-color:#1e293b}",
    ".lead{background:#132036}.need,.row .k,.foot{color:#9ca3af}.need b{color:#f9fafb}.row{border-color:#1e293b}a{color:#7cb4ff}}",
  ].join("");

  var LOGO =
    '<svg viewBox="0 0 128 128" aria-hidden="true"><path d="M35 32 L93 32 L83 50 L53 50 L53 56 L75 56 L65 74 L53 74 L53 96 L35 96 Z" fill="#2684FF"/></svg>';

  function removePanel() {
    var old = document.getElementById(HOST_ID);
    if (old) old.remove();
  }

  // The model page's right-hand column, which opens with "Downloads last month". Found by its words rather than its
  // classes, which change with Hugging Face's releases; when it is not there, the panel floats in a corner instead.
  function sidebar() {
    var nodes = document.querySelectorAll("main h2, main h3, main dt, main div, main span");
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.childElementCount === 0 && /^Downloads last month$/i.test((n.textContent || "").trim())) {
        return n.closest("section") || null;
      }
    }
    return null;
  }

  function build(answer, docked) {
    var rows = answer.rows || [];
    var lead = rows[answer.lead] || rows[0];
    if (!lead) return null;
    var main = lead.rent || lead.cheapest;

    var card = el("div", { class: "card" + (docked ? "" : " float"), role: "complementary", "aria-label": "GPU to run this model, by FastGPU" });
    var logo = el("span", { class: "logo" });
    logo.innerHTML = LOGO;
    var head = el("div", { class: "head" }, [logo, el("span", { class: "title", text: "GPU to run this model" })]);
    if (!docked) {
      var close = el("button", { class: "x", type: "button", "aria-label": "Minimise", text: "×" });
      close.addEventListener("click", function () {
        render(answer, false, true);
      });
      head.appendChild(close);
    }
    card.appendChild(head);

    var leadBox = el("div", { class: "lead" }, [
      el("div", { class: "need" }, [
        lead.vram_gb !== null ? el("b", { text: gb(lead.vram_gb) }) : null,
        lead.vram_gb !== null ? " of GPU memory to run it " + (lead.precision === "as-published" ? "as published" : "at " + lead.label) : "",
      ]),
    ]);
    if (main) {
      leadBox.appendChild(el("div", { class: "setup", text: setupText(main) + " at " + main.provider_label + ", " + money(main.usd_hr) }));
      if (main.rent_url) leadBox.appendChild(link(main.rent_url, "Rent on " + main.provider_label, "rent"));
    } else if (lead.multi_node) {
      leadBox.appendChild(
        el("div", { class: "setup", text: "Takes " + (lead.multi_node.gpu_count_needed || "several") + "x " + lead.multi_node.gpu + " across nodes" }),
      );
    }
    card.appendChild(leadBox);

    rows.forEach(function (r, i) {
      if (i === answer.lead) return;
      var s = r.rent || r.cheapest;
      var right = s ? setupText(s) + ", " + money(s.usd_hr) : r.multi_node ? "multi-node" : "no single node";
      var v = el("span", { class: "v" });
      if (s && s.rent_url) v.appendChild(link(s.rent_url, right));
      else v.textContent = right;
      card.appendChild(el("div", { class: "row" }, [el("span", { class: "k", text: r.label + (r.vram_gb !== null ? " · " + gb(r.vram_gb) : "") }), v]));
    });

    var cheaper = lead.cheapest && lead.rent && lead.cheapest.usd_hr < lead.rent.usd_hr ? lead.cheapest : null;
    card.appendChild(
      link(
        answer.page_url,
        cheaper
          ? "From " + money(cheaper.usd_hr) + " elsewhere, longer context, fine-tuning: full breakdown"
          : "Longer context, fine-tuning and every cloud: full breakdown",
        "more",
      ),
    );
    card.appendChild(el("div", { class: "foot", text: "Live prices by FastGPU. Some of the links are from our partners. We might earn a commission if you click one." }));
    return card;
  }

  function render(answer, preferDock, minimised) {
    removePanel();
    var host = el("div", { id: HOST_ID });
    var root = host.attachShadow({ mode: "open" });
    root.appendChild(el("style", { text: CSS }));
    var side = preferDock ? sidebar() : null;
    if (minimised) {
      var lead = (answer.rows || [])[answer.lead] || {};
      var s = lead.rent || lead.cheapest;
      var pill = el("button", { class: "pill", type: "button", "aria-label": "Show the GPU to run this model" }, [
        (lead.vram_gb !== null && lead.vram_gb !== undefined ? gb(lead.vram_gb) : "GPU") + (s ? " · from " + money(s.usd_hr) : ""),
      ]);
      pill.addEventListener("click", function () {
        render(answer, false, false);
      });
      root.appendChild(pill);
      document.body.appendChild(host);
      return;
    }
    var card = build(answer, Boolean(side));
    if (!card) return;
    root.appendChild(card);
    if (side) side.insertBefore(host, side.firstChild);
    else document.body.appendChild(host);
  }

  function ask(repo) {
    answers[repo] = null;
    fetch(API + "?model=" + encodeURIComponent(repo) + "&src=ext-hf", { credentials: "omit" })
      .then(function (r) {
        return r.ok ? r.json() : false;
      })
      .then(function (body) {
        answers[repo] = body && body.rows && body.rows.length ? body : false;
        tick();
      })
      .catch(function () {
        answers[repo] = false;
      });
  }

  function tick() {
    var repo = repoOf(location.pathname);
    if (!repo) {
      if (shownFor) removePanel();
      shownFor = null;
      return;
    }
    if (!(repo in answers)) return ask(repo);
    var answer = answers[repo];
    if (!answer) {
      if (shownFor) removePanel();
      shownFor = null;
      return;
    }
    // Hugging Face moves between pages without reloading and redraws its columns, so the panel is put back when the
    // page it answered is replaced, and redrawn for a new model.
    if (shownFor !== repo || !document.getElementById(HOST_ID)) {
      shownFor = repo;
      render(answer, true, false);
    }
  }

  tick();
  setInterval(tick, 1500);
})();
