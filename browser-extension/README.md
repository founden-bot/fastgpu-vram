# FastGPU for Hugging Face (browser extension)

On every Hugging Face model page, the GPU memory the model needs (as published, 16, 8 and 4 bit) and the cheapest
cloud GPU setup that holds it, priced live by [FastGPU](https://fastgpu.co/extension). Plain JavaScript, no build step,
no permissions, no remote code.

## Install (Chrome, Edge, Brave)
1. Download this folder (or the zip from https://fastgpu.co/extension) and unzip it.
2. Open `chrome://extensions` (Edge: `edge://extensions`), turn on Developer mode.
3. Click Load unpacked and pick the folder.
4. Open any model on Hugging Face, for example https://huggingface.co/Qwen/Qwen3-32B

Store listings (Firefox Add-ons, Chrome Web Store) are linked from https://fastgpu.co/extension once they are public.

## Privacy
Runs only on huggingface.co. It reads the model id from the page address and asks FastGPU's public API
(`https://fastgpu.co/api/v1/model-fit?model=<org>/<name>`) about that model. No cookies, no account, nothing else read.

Rent links open the cloud through FastGPU, and the clouds they open pay FastGPU a referral fee. The price you pay is the
cloud's own.

License: MIT
