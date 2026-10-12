# Offline image-retrieval PoC (NORMAL app evaluation only)

This folder is **never imported by the Next.js application**.

## Setup (once)

```powershell
py -3 -m venv scripts/poc-image-retrieval/.venv
scripts\poc-image-retrieval\.venv\Scripts\python.exe -m pip install -r scripts/poc-image-retrieval/requirements.txt
```

## Run

Artifacts land in `data/poc-artwork-image-retrieval/`.

```powershell
node --use-system-ca scripts/poc-image-retrieval/build_manifest.mjs
node --use-system-ca scripts/poc-image-retrieval/download_references.mjs
scripts\poc-image-retrieval\.venv\Scripts\python.exe scripts/poc-image-retrieval/run_poc.py all
```

Optional VLM verification (uses `OPENAI_API_KEY` from `.env.local`, offline replay only):

```powershell
node --env-file=.env.local --use-system-ca --experimental-strip-types --import ./scripts/register-alias.mjs scripts/poc-image-retrieval/run_vlm_verify.mjs
```
