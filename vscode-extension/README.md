# FastGPU: GPU and VRAM for Hugging Face models

Hover a Hugging Face model id in your code and see what it takes to run it: the GPU memory it needs at 16, 8 and 4 bits,
and the cheapest cloud GPU setup that holds it right now, priced live by [FastGPU](https://fastgpu.co/vram-calculator).

Works wherever model ids show up:

```python
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-32B")   # hover the id
```

```bash
vllm serve meta-llama/Llama-3.1-8B-Instruct
```

```yaml
base_model: mistralai/Mistral-Small-3.2-24B-Instruct-2506
```

It also reads `huggingface.co/<org>/<name>` addresses.

## What the hover shows
- **GPU memory** the model needs to run as published and at 16, 8 and 4 bits, read from the model's own files on the Hub.
- **The cheapest setup that holds it** (one card, or several in one machine) at a cloud's live hourly rate, with a Rent link.
- **A link to the full breakdown** on fastgpu.co: longer context, many requests at once, fine-tuning, and every cloud that rents a setup that fits.

Prices come from FastGPU's live comparison of GPU clouds, refreshed about every 20 minutes.

## Command
**FastGPU: GPU for a Hugging Face model** (Command Palette) asks for any model id and lists the setups for each precision.

## Privacy
The extension sends only the model id you hover (or type into the command) to FastGPU's public API,
`https://fastgpu.co/api/v1/model-fit?model=<org>/<name>`, and it asks only about an id on a line that reads like model
code (a model, from_pretrained, vllm, a tokenizer and the like, on that line or the three above it) or a huggingface.co
address, so an import path or a team/project name never leaves your editor. No file contents, no telemetry, no account.
Turn the hover off with the setting `fastgpu.hover.enabled`.

## Disclosure
Rent links open the cloud through FastGPU, and the clouds they open pay FastGPU a referral fee. The price you pay is the
cloud's own.

## Also
The [FastGPU browser extension](https://fastgpu.co/extension) shows the same answer at the top of every model page on
huggingface.co.
