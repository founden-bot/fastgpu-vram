# FastGPU VRAM Calculator CLI & Live Model Card Badges

Calculate exact GPU memory (VRAM) requirements for any public Hugging Face model (LLMs, vision-language, ComfyUI/Flux image, and Wan/Hunyuan/LTX video models) and find live, in-stock cloud GPU rental setups across 45+ GPU clouds. Powered by [FastGPU](https://fastgpu.co/vram-calculator)'s free, keyless API and MCP server.

## Quick Start (Zero Dependencies)

Requires Python 3.8+ (standard library only, no API key):

```bash
curl -sO https://raw.githubusercontent.com/founden-bot/fastgpu-vram/main/fastgpu_vram.py
python3 fastgpu_vram.py Qwen/Qwen3-32B
python3 fastgpu_vram.py black-forest-labs/FLUX.1-dev --budget 1.00
python3 fastgpu_vram.py Wan-AI/Wan2.2-T2V-A14B
python3 fastgpu_vram.py tencent/HunyuanVideo-1.5
python3 fastgpu_vram.py Lightricks/LTX-2
python3 fastgpu_vram.py deepseek-ai/DeepSeek-R1-Distill-Llama-70B
python3 fastgpu_vram.py meta-llama/Llama-3.3-70B-Instruct
```

## Live VRAM & GPU Price Badges for Model Cards / READMEs

Drop a live, hourly-refreshed SVG badge into any Hugging Face model card or GitHub README:

```markdown
[![Qwen3-32B VRAM & live GPU rental price on FastGPU](https://fastgpu.co/badge/model/Qwen/Qwen3-32B.svg)](https://fastgpu.co/vram-calculator/Qwen/Qwen3-32B)
```

Replace `Qwen/Qwen3-32B` with any public Hugging Face `<org>/<model>` repo id (works for LLMs, VLMs, diffusion, and video models):

| Model | Live Badge | Calculator & GPU Guide |
| --- | --- | --- |
| FLUX.1-dev (ComfyUI) | [![FLUX.1-dev](https://fastgpu.co/badge/model/black-forest-labs/FLUX.1-dev.svg)](https://fastgpu.co/vram-calculator/black-forest-labs/FLUX.1-dev) | [Size & rent](https://fastgpu.co/vram-calculator/black-forest-labs/FLUX.1-dev) · [ComfyUI guide](https://fastgpu.co/best-gpu-for/comfyui) |
| FLUX.2-dev (32B) | [![FLUX.2-dev](https://fastgpu.co/badge/model/black-forest-labs/FLUX.2-dev.svg)](https://fastgpu.co/vram-calculator/black-forest-labs/FLUX.2-dev) | [Size & rent](https://fastgpu.co/vram-calculator/black-forest-labs/FLUX.2-dev) · [FLUX.2 guide](https://fastgpu.co/best-gpu-for/flux-2) |
| Wan 2.2 A14B (Video) | [![Wan2.2-T2V-A14B](https://fastgpu.co/badge/model/Wan-AI/Wan2.2-T2V-A14B.svg)](https://fastgpu.co/vram-calculator/Wan-AI/Wan2.2-T2V-A14B) | [Size & rent](https://fastgpu.co/vram-calculator/Wan-AI/Wan2.2-T2V-A14B) · [Wan 2.2 guide](https://fastgpu.co/best-gpu-for/wan-2-2) |
| HunyuanVideo 1.5 (8.3B) | [![HunyuanVideo-1.5](https://fastgpu.co/badge/model/tencent/HunyuanVideo-1.5.svg)](https://fastgpu.co/vram-calculator/tencent/HunyuanVideo-1.5) | [Size & rent](https://fastgpu.co/vram-calculator/tencent/HunyuanVideo-1.5) · [HunyuanVideo guide](https://fastgpu.co/best-gpu-for/hunyuan-video) |
| LTX-2 (19B Video) | [![LTX-2](https://fastgpu.co/badge/model/Lightricks/LTX-2.svg)](https://fastgpu.co/vram-calculator/Lightricks/LTX-2) | [Size & rent](https://fastgpu.co/vram-calculator/Lightricks/LTX-2) · [LTX-2 guide](https://fastgpu.co/best-gpu-for/ltx-video) |
| Qwen3-32B | [![Qwen3-32B](https://fastgpu.co/badge/model/Qwen/Qwen3-32B.svg)](https://fastgpu.co/vram-calculator/Qwen/Qwen3-32B) | [Size & rent](https://fastgpu.co/vram-calculator/Qwen/Qwen3-32B) · [Qwen3 32B guide](https://fastgpu.co/best-gpu-for/qwen3-32b) |
| DeepSeek-R1 70B | [![DeepSeek-R1-70B](https://fastgpu.co/badge/model/deepseek-ai/DeepSeek-R1-Distill-Llama-70B.svg)](https://fastgpu.co/vram-calculator/deepseek-ai/DeepSeek-R1-Distill-Llama-70B) | [Size & rent](https://fastgpu.co/vram-calculator/deepseek-ai/DeepSeek-R1-Distill-Llama-70B) · [DeepSeek-R1 70B guide](https://fastgpu.co/best-gpu-for/deepseek-r1-70b) |
| Llama 3.3 70B | [![Llama-3.3-70B](https://fastgpu.co/badge/model/meta-llama/Llama-3.3-70B-Instruct.svg)](https://fastgpu.co/vram-calculator/meta-llama/Llama-3.3-70B-Instruct) | [Size & rent](https://fastgpu.co/vram-calculator/meta-llama/Llama-3.3-70B-Instruct) · [Llama 3 70B guide](https://fastgpu.co/best-gpu-for/llama-3-70b) |
| DeepSeek-V4.1-Flash | [![DeepSeek-V4.1-Flash](https://fastgpu.co/badge/model/deepseek-ai/DeepSeek-V4.1-Flash-1214.svg)](https://fastgpu.co/vram-calculator/deepseek-ai/DeepSeek-V4.1-Flash-1214) | [Size & rent](https://fastgpu.co/vram-calculator/deepseek-ai/DeepSeek-V4.1-Flash-1214) · [DeepSeek V4.1 guide](https://fastgpu.co/best-gpu-for/deepseek-v4-1-flash) |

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
- Model-to-GPU Guides (LLMs, ComfyUI, Flux, Wan, HunyuanVideo, LTX): [fastgpu.co/best-gpu-for](https://fastgpu.co/best-gpu-for)
- Timed AI Video & Image Cost per Clip: [fastgpu.co/ai-video-cost](https://fastgpu.co/ai-video-cost) · [fastgpu.co/ai-image-cost](https://fastgpu.co/ai-image-cost)
- Hugging Face Space: [fastgpu/vram-and-gpu-cost-calculator](https://huggingface.co/spaces/fastgpu/vram-and-gpu-cost-calculator)
- Free API & OpenAPI Docs: [fastgpu.co/docs](https://fastgpu.co/docs)
- Open GPU Price & VRAM Datasets: [fastgpu/cloud-gpu-prices](https://huggingface.co/datasets/fastgpu/cloud-gpu-prices) · [fastgpu/open-model-vram-requirements](https://huggingface.co/datasets/fastgpu/open-model-vram-requirements)

## Extensions
- [browser-extension/](browser-extension/): the same answer at the top of every model page on huggingface.co (Chrome, Edge, Brave, Firefox).
- [vscode-extension/](vscode-extension/): hover a model id in VS Code, Cursor or Windsurf to see the GPU memory it needs and the cheapest cloud GPU that holds it.

Both read FastGPU's keyless API, `https://fastgpu.co/api/v1/model-fit?model=<org>/<name>`. Install links: https://fastgpu.co/extension

## Live GPU Cloud Price Index & Market Data

- **Canonical Live GPU Cloud Price Index:** [fastgpu.co/price-index](https://fastgpu.co/price-index) (composite index + 30-day Spot, On-Demand, Reserved, and Hyperscaler benchmarks for H100 SXM, H200, B200, A100 80GB, and RTX 4090)
- **Downloadable 30-Day Sample (Keyless):** [CSV](https://fastgpu.co/api/for-providers/sample?format=csv&download=1) · [JSON](https://fastgpu.co/api/for-providers/sample?format=json&download=1)
- **Market Data for GPU Clouds & AI-Infra Teams:** [fastgpu.co/for-providers](https://fastgpu.co/for-providers)
