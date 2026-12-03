#!/usr/bin/env python3
"""
fastgpu_vram.py - Zero-dependency CLI to calculate VRAM for any Hugging Face model
and list live in-stock cloud GPU rental setups via FastGPU's free API.

Usage:
  python3 fastgpu_vram.py Qwen/Qwen3-32B
  python3 fastgpu_vram.py black-forest-labs/FLUX.1-dev --budget 1.00
  python3 fastgpu_vram.py deepseek-ai/DeepSeek-V4-Pro --context 16384
"""
import argparse
import json
import sys
import urllib.parse
import urllib.request


def main() -> int:
    parser = argparse.ArgumentParser(description="Size VRAM for any Hugging Face model and list live cloud GPU setups.")
    parser.add_argument("model", help="Hugging Face model id (e.g. Qwen/Qwen3-32B) or size (e.g. 70B)")
    parser.add_argument("--task", default="inference", choices=["inference", "finetune-lora", "finetune-full"], help="Workload type")
    parser.add_argument("--precision", default=None, choices=["fp16", "int8", "int4"], help="Weight precision override")
    parser.add_argument("--context", type=int, default=4096, help="Context length in tokens (default: 4096)")
    parser.add_argument("--budget", type=float, default=None, help="Max hourly budget in USD for the whole setup")
    parser.add_argument("--json", action="store_true", help="Output raw JSON from FastGPU API")
    args = parser.parse_args()

    params = {
        "model": args.model,
        "task": args.task,
        "context_tokens": str(args.context),
        "rent_now": "true",
    }
    if args.precision:
        params["precision"] = args.precision
    if args.budget is not None:
        params["budget_usd_hr"] = str(args.budget)

    url = "https://fastgpu.co/api/v1/match?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "fastgpu-vram-cli/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except Exception as exc:
        print(f"Error querying FastGPU API: {exc}", file=sys.stderr)
        return 1

    if args.json:
        print(json.dumps(data, indent=2))
        return 0

    w = data.get("workload") or {}
    print(f"Model:   {args.model}")
    print(f"Sizing:  {w.get('interpretation') or 'n/a'}")
    if w.get("vram_required_gb"):
        print(f"VRAM:    ~{w['vram_required_gb']} GB")
    if w.get("vram_calculator_url"):
        print(f"Page:    {w['vram_calculator_url']}")
    print()

    bookable = (data.get("rent_now") or {}).get("bookable") or []
    if bookable:
        print("In-stock cloud GPU setups (live):")
        for row in bookable[:6]:
            setup = f"{row['gpu_count']}x {row['gpu']}" if row.get("gpu_count", 1) > 1 else row["gpu"]
            tps = f" | ~{row['tokens_per_sec']} tok/s" if row.get("tokens_per_sec") else ""
            print(f"  - {setup:22s} | ${row['effective_usd_hr']:.3f}/hr | {row['provider_label']}{tps}")
            if row.get("rent_url"):
                print(f"    Rent: {row['rent_url']}")
    else:
        print("No single-node in-stock setup matched your filters. Try adjusting --precision or --budget.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
