# FastGPU VRAM Calculator CLI & Live Model Card Badges

Calculate exact GPU memory (VRAM) requirements for any public Hugging Face model (LLMs, vision-language, image, and video models) and find live, in-stock cloud GPU rental setups across 40+ GPU clouds. Powered by [FastGPU](https://fastgpu.co/vram-calculator)'s free, keyless API and MCP server.

## Quick Start (Zero Dependencies)

Requires Python 3.8+ (standard library only, no API key):

```bash
curl -sO https://raw.githubusercontent.com/founden-bot/fastgpu-vram/main/fastgpu_vram.py
python3 fastgpu_vram.py Qwen/Qwen3-32B
python3 fastgpu_vram.py black-forest-labs/FLUX.1-dev --budget 1.00
python3 fastgpu_vram.py deepseek-ai/DeepSeek-V4-Pro --context 16384
```

## Live VRAM & GPU Price Badges for Model Cards / READMEs

Drop a live, hourly-refreshed SVG badge into any Hugging Face model card or GitHub README:

```markdown
[![Qwen3-32B VRAM & live GPU rental price on FastGPU](https://fastgpu.co/badge/model/Qwen/Qwen3-32B.svg)](https://fastgpu.co/vram-calculator/Qwen/Qwen3-32B)
```

Replace `Qwen/Qwen3-32B` with any public Hugging Face `<org>/<model>` repo id (works for LLMs, VLMs, diffusion, and video models):

| Model | Live Badge | Calculator Page |
| --- | --- | --- |
| Qwen3-8B | [![Qwen3-8B](https://fastgpu.co/badge/model/Qwen/Qwen3-8B.svg)](https://fastgpu.co/vram-calculator/Qwen/Qwen3-8B) | [Size & rent](https://fastgpu.co/vram-calculator/Qwen/Qwen3-8B) |
| FLUX.1-dev | [![FLUX.1-dev](https://fastgpu.co/badge/model/black-forest-labs/FLUX.1-dev.svg)](https://fastgpu.co/vram-calculator/black-forest-labs/FLUX.1-dev) | [Size & rent](https://fastgpu.co/vram-calculator/black-forest-labs/FLUX.1-dev) |
| DeepSeek-V4-Flash | [![DeepSeek-V4-Flash](https://fastgpu.co/badge/model/deepseek-ai/DeepSeek-V4-Flash.svg)](https://fastgpu.co/vram-calculator/deepseek-ai/DeepSeek-V4-Flash) | [Size & rent](https://fastgpu.co/vram-calculator/deepseek-ai/DeepSeek-V4-Flash) |
| DeepSeek-V4-Pro | [![DeepSeek-V4-Pro](https://fastgpu.co/badge/model/deepseek-ai/DeepSeek-V4-Pro.svg)](https://fastgpu.co/vram-calculator/deepseek-ai/DeepSeek-V4-Pro) | [Size & rent](https://fastgpu.co/vram-calculator/deepseek-ai/DeepSeek-V4-Pro) |

## Use FastGPU as an MCP Server (Claude Code, Cursor, Windsurf, VS Code)

No install, no API key. Streamable HTTP endpoint: `https://fastgpu.co/api/mcp` (Official MCP Registry: `co.fastgpu/fastgpu`).

**Claude Code:**
```bash
claude mcp add --transport http fastgpu https://fastgpu.co/api/mcp
```

**Cursor / VS Code (`mcp.json`):**
```json
{
  "mcpServers": {
    "fastgpu": {
      "url": "https://fastgpu.co/api/mcp"
    }
  }
}
```

## Links

- Web VRAM Calculator: [fastgpu.co/vram-calculator](https://fastgpu.co/vram-calculator)
- Hugging Face Space: [fastgpu/vram-and-gpu-cost-calculator](https://huggingface.co/spaces/fastgpu/vram-and-gpu-cost-calculator)
- Free API & OpenAPI Docs: [fastgpu.co/docs](https://fastgpu.co/docs)
- Open GPU Price Dataset: [fastgpu/cloud-gpu-prices](https://huggingface.co/datasets/fastgpu/cloud-gpu-prices)

## Extensions
- [browser-extension/](browser-extension/): the same answer at the top of every model page on huggingface.co (Chrome, Edge, Brave, Firefox).
- [vscode-extension/](vscode-extension/): hover a model id in VS Code, Cursor or Windsurf to see the GPU memory it needs and the cheapest cloud GPU that holds it.

Both read FastGPU's keyless API, `https://fastgpu.co/api/v1/model-fit?model=<org>/<name>`. Install links: https://fastgpu.co/extension

## Live GPU Cloud Price Index & Market Data

- **Canonical Live GPU Cloud Price Index:** [fastgpu.co/price-index](https://fastgpu.co/price-index) (composite index + 30-day Spot, On-Demand, Reserved, and Hyperscaler benchmarks for H100 SXM, H200, B200, A100 80GB, and RTX 4090)
- **Downloadable 30-Day Sample (Keyless):** [CSV](https://fastgpu.co/api/for-providers/sample?format=csv&download=1) · [JSON](https://fastgpu.co/api/for-providers/sample?format=json&download=1)
- **Market Data for GPU Clouds & AI-Infra Teams:** [fastgpu.co/for-providers](https://fastgpu.co/for-providers)
