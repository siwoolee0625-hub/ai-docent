"""
OFFLINE artwork image-retrieval PoC pipeline.

Isolated under scripts/poc-image-retrieval/.venv — never imported by Next.js.
"""

from __future__ import annotations

import argparse
import io
import json
import math
import random
import statistics
import time
from pathlib import Path

import numpy as np
import open_clip
import torch
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[2]
POC_DIR = ROOT / "data" / "poc-artwork-image-retrieval"
MANIFEST_PATH = POC_DIR / "manifest.json"
REFS_DIR = POC_DIR / "references"
VARIANTS_DIR = POC_DIR / "variants"
EMB_PATH = POC_DIR / "reference_embeddings.npz"
QUERIES_PATH = POC_DIR / "query_embeddings.npz"
RESULTS_PATH = POC_DIR / "retrieval_results.json"
REPORT_PATH = POC_DIR / "REPORT.md"
MODEL_NAME = "ViT-B-32"
PRETRAINED = "openai"
USER_AGENT = "ai-docent-poc-image-retrieval/0.1 (offline evaluation; not production)"


def load_manifest() -> dict:
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


def download_references(artworks: list[dict]) -> None:
    """Prefer Node download_references.mjs (system CA). Here: normalize existing files."""
    REFS_DIR.mkdir(parents=True, exist_ok=True)
    missing = []
    for art in artworks:
        aid = art["artwork_id"]
        out = REFS_DIR / f"{aid}.jpg"
        if not out.exists() or out.stat().st_size < 500:
            missing.append(aid)
            continue
        # Re-encode / thumbnail any downloaded blob into RGB JPEG
        try:
            img = Image.open(out).convert("RGB")
        except Exception:
            # Node may have saved non-JPEG bytes with .jpg suffix
            img = Image.open(io.BytesIO(out.read_bytes())).convert("RGB")
        img.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
        img.save(out, format="JPEG", quality=90)
    if missing:
        raise SystemExit(
            "Missing reference images for "
            f"{len(missing)} artworks. Run first:\n"
            "  node --use-system-ca scripts/poc-image-retrieval/download_references.mjs\n"
            f"Missing ids: {missing[:5]}..."
        )


def center_crop(img: Image.Image, fraction: float = 0.7) -> Image.Image:
    w, h = img.size
    nw, nh = int(w * fraction), int(h * fraction)
    left = (w - nw) // 2
    top = (h - nh) // 2
    return img.crop((left, top, left + nw, top + nh))


def perspective_warp(img: Image.Image, strength: float = 0.08) -> Image.Image:
    w, h = img.size
    dx = w * strength
    dy = h * strength
    # Mild phone-camera tilt: push corners asymmetrically
    src = [(0, 0), (w, 0), (w, h), (0, h)]
    dst = [
        (dx, dy * 0.5),
        (w - dx * 0.3, dy),
        (w - dx * 0.5, h - dy * 0.4),
        (dx * 0.4, h - dy * 0.2),
    ]
    return img.transform(
        (w, h),
        Image.Transform.PERSPECTIVE,
        _find_perspective_coeffs(dst, src),
        Image.Resampling.BICUBIC,
    )


def _find_perspective_coeffs(pa, pb):
    """Map quad pb -> pa (PIL PERSPECTIVE coeffs)."""
    matrix = []
    for p1, p2 in zip(pa, pb):
        matrix.append([p1[0], p1[1], 1, 0, 0, 0, -p2[0] * p1[0], -p2[0] * p1[1]])
        matrix.append([0, 0, 0, p1[0], p1[1], 1, -p2[1] * p1[0], -p2[1] * p1[1]])
    A = np.array(matrix, dtype=np.float64)
    B = np.array([x for p in pb for x in p], dtype=np.float64)
    res = np.linalg.lstsq(A, B, rcond=None)[0]
    return res.tolist()


def lighting_variant(img: Image.Image) -> Image.Image:
    out = ImageEnhance.Brightness(img).enhance(0.78)
    out = ImageEnhance.Contrast(out).enhance(1.22)
    out = ImageEnhance.Color(out).enhance(0.9)
    return out


def build_variants(artworks: list[dict]) -> list[dict]:
    VARIANTS_DIR.mkdir(parents=True, exist_ok=True)
    queries: list[dict] = []
    for art in artworks:
        aid = art["artwork_id"]
        ref_path = REFS_DIR / f"{aid}.jpg"
        img = Image.open(ref_path).convert("RGB")
        makers = {
            "original": lambda im: im.copy(),
            "crop": lambda im: center_crop(im, 0.68),
            "perspective": perspective_warp,
            "lighting": lighting_variant,
        }
        for kind, fn in makers.items():
            out = VARIANTS_DIR / f"{aid}__{kind}.jpg"
            variant = fn(img)
            variant.save(out, format="JPEG", quality=88)
            queries.append(
                {
                    "query_id": f"{aid}__{kind}",
                    "artwork_id": aid,
                    "variant": kind,
                    "path": str(out.relative_to(ROOT)).replace("\\", "/"),
                    "expected_id": aid,
                    "is_negative": False,
                    "region": art["region"],
                    "form": art["form"],
                    "category": art["category"],
                    "confusable_group": art.get("confusable_group"),
                    "title": art["canonical_title"],
                }
            )
    return queries


def build_negatives(artworks: list[dict], queries: list[dict]) -> list[dict]:
    """Add cross-work negatives and a synthetic non-art query."""
    by_id = {a["artwork_id"]: a for a in artworks}
    extra: list[dict] = []

    # Confusable-group wrong-target negatives: query A original, expect NOT B
    # (evaluated separately as false-nearest behavior)
    groups: dict[str, list[str]] = {}
    for a in artworks:
        g = a.get("confusable_group")
        if g:
            groups.setdefault(g, []).append(a["artwork_id"])

    for g, ids in groups.items():
        if len(ids) < 2:
            continue
        # Use original of first as query; nearest neighbor should ideally be self,
        # but we also record whether Top1 is a same-group other work.
        # Already covered by original queries — mark metadata only in results.

    # Artwork not in PoC index: pick a live catalog image outside the set if
    # a "out_of_index" folder image exists; else synthesize a non-art gradient.
    nonart = VARIANTS_DIR / "_negative_nonart.jpg"
    if not nonart.exists():
        rng = np.random.default_rng(42)
        arr = (rng.random((512, 512, 3)) * 255).astype(np.uint8)
        # Soft blobs — art-like abstract noise, not a catalog work
        Image.fromarray(arr).save(nonart, format="JPEG", quality=85)
    extra.append(
        {
            "query_id": "negative__nonart",
            "artwork_id": None,
            "variant": "negative_nonart",
            "path": str(nonart.relative_to(ROOT)).replace("\\", "/"),
            "expected_id": None,
            "is_negative": True,
            "negative_type": "non_art",
            "region": None,
            "form": None,
            "category": None,
            "confusable_group": None,
            "title": "synthetic non-art",
        }
    )

    # Out-of-index: download one known PD work not in manifest if possible via
    # using a Commons contemporary painting from catalog reports — skip network
    # here; use a second synthetic patterned image as out-of-index stand-in.
    out_idx = VARIANTS_DIR / "_negative_out_of_index.jpg"
    if not out_idx.exists():
        img = Image.new("RGB", (640, 480), (30, 90, 140))
        for i in range(12):
            patch = Image.new("RGB", (80, 60), (200 - i * 10, 40 + i * 8, 80))
            img.paste(patch, ((40 * i) % 560, (20 * i) % 400))
        img.save(out_idx, format="JPEG", quality=85)
    extra.append(
        {
            "query_id": "negative__out_of_index",
            "artwork_id": None,
            "variant": "negative_out_of_index",
            "path": str(out_idx.relative_to(ROOT)).replace("\\", "/"),
            "expected_id": None,
            "is_negative": True,
            "negative_type": "out_of_index",
            "region": None,
            "form": None,
            "category": None,
            "confusable_group": None,
            "title": "synthetic out-of-index stand-in",
        }
    )

    # Cross-confusable negative queries: for Grande Jatte, query oil sketch
    # with expected = oil sketch (already in positives). Add explicit
    # "wrong identity if Top1 is canonical when query is study" checks in eval.

    return queries + extra


def load_model():
    device = "cuda" if torch.cuda.is_available() else "cpu"
    model, _, preprocess = open_clip.create_model_and_transforms(
        MODEL_NAME, pretrained=PRETRAINED
    )
    model.eval()
    model.to(device)
    return model, preprocess, device


@torch.no_grad()
def embed_paths(model, preprocess, device, paths: list[Path]) -> np.ndarray:
    vectors = []
    for p in paths:
        img = preprocess(Image.open(p).convert("RGB")).unsqueeze(0).to(device)
        feat = model.encode_image(img)
        feat = feat / feat.norm(dim=-1, keepdim=True)
        vectors.append(feat.squeeze(0).cpu().numpy().astype(np.float32))
    return np.stack(vectors, axis=0)


def cosine_topk(query: np.ndarray, refs: np.ndarray, ids: list[str], k: int = 5):
    sims = refs @ query
    order = np.argsort(-sims)[:k]
    return [
        {"artwork_id": ids[i], "score": float(sims[i])}
        for i in order
    ]


def percentile(values: list[float], p: float) -> float:
    if not values:
        return float("nan")
    s = sorted(values)
    idx = min(len(s) - 1, max(0, math.ceil(p / 100 * len(s)) - 1))
    return s[idx]


def evaluate(artworks: list[dict], queries: list[dict], ref_emb: np.ndarray, ref_ids: list[str], q_emb: np.ndarray):
    results = []
    latencies = []
    for qi, q in enumerate(queries):
        t0 = time.perf_counter()
        top = cosine_topk(q_emb[qi], ref_emb, ref_ids, k=5)
        elapsed_ms = (time.perf_counter() - t0) * 1000
        latencies.append(elapsed_ms)
        top1 = top[0]["artwork_id"] if top else None
        top5_ids = [t["artwork_id"] for t in top]
        expected = q.get("expected_id")
        hit1 = expected is not None and top1 == expected
        hit5 = expected is not None and expected in top5_ids
        same_group_top1 = False
        g = q.get("confusable_group")
        if g and top1 and expected and top1 != expected:
            other = next((a for a in artworks if a["artwork_id"] == top1), None)
            same_group_top1 = bool(other and other.get("confusable_group") == g)

        results.append(
            {
                **q,
                "top1": top1,
                "top5": top,
                "hit_at_1": hit1,
                "hit_at_5": hit5,
                "same_group_false_top1": same_group_top1,
                "latency_ms": elapsed_ms,
            }
        )

    positives = [r for r in results if not r.get("is_negative")]
    negatives = [r for r in results if r.get("is_negative")]

    def rate(rows, key):
        if not rows:
            return None
        return sum(1 for r in rows if r[key]) / len(rows)

    def subset(pred):
        rows = [r for r in positives if pred(r)]
        return {
            "n": len(rows),
            "recall_at_1": rate(rows, "hit_at_1"),
            "recall_at_5": rate(rows, "hit_at_5"),
        }

    metrics = {
        "model": f"open_clip:{MODEL_NAME}:{PRETRAINED}",
        "reference_count": len(ref_ids),
        "positive_queries": len(positives),
        "negative_queries": len(negatives),
        "overall": subset(lambda r: True),
        "by_variant": {
            v: subset(lambda r, vv=v: r["variant"] == vv)
            for v in ["original", "crop", "perspective", "lighting"]
        },
        "by_region": {
            "korean": subset(lambda r: r.get("region") == "korean"),
            "western": subset(lambda r: r.get("region") == "western"),
        },
        "by_form": {
            "painting": subset(lambda r: r.get("form") == "painting"),
            "object": subset(lambda r: r.get("form") == "object"),
        },
        "latency_ms": {
            "median": statistics.median(latencies) if latencies else None,
            "p95": percentile(latencies, 95),
            "mean": statistics.mean(latencies) if latencies else None,
        },
        "negatives": [
            {
                "query_id": n["query_id"],
                "top1": n["top1"],
                "top1_score": n["top5"][0]["score"] if n["top5"] else None,
                "top5": n["top5"],
            }
            for n in negatives
        ],
        "confusable_false_top1_rate": (
            sum(1 for r in positives if r["same_group_false_top1"]) / len(positives)
            if positives
            else None
        ),
    }

    # Grande Jatte detail
    jatte_ids = {
        a["artwork_id"]: a
        for a in artworks
        if a.get("confusable_group") == "grande_jatte"
    }
    canonical = next(
        (
            a
            for a in artworks
            if a.get("confusable_group") == "grande_jatte"
            and "Sunday on La Grande Jatte" in (a.get("title") or "")
            and "Study" not in (a.get("title") or "")
            and "Sketch" not in (a.get("title") or "")
            and "Oil" not in (a.get("title") or "")
        ),
        None,
    )
    # Prefer Korean title match
    if not canonical:
        canonical = next(
            (
                a
                for a in artworks
                if a["artwork_id"] == "c7cf0daf-4aca-46ad-a119-2eac58ccf8ef"
            ),
            None,
        )

    jatte_report = {"canonical_id": canonical["artwork_id"] if canonical else None, "rows": []}
    for r in positives:
        if r["artwork_id"] not in jatte_ids:
            continue
        jatte_report["rows"].append(
            {
                "query": r["query_id"],
                "expected": r["expected_id"],
                "title": r["title"],
                "variant": r["variant"],
                "top1": r["top1"],
                "hit_at_1": r["hit_at_1"],
                "hit_at_5": r["hit_at_5"],
                "top5_ids": [t["artwork_id"] for t in r["top5"]],
            }
        )
    metrics["grande_jatte"] = jatte_report

    # 추성부도
    chuseong_id = "d674b84e-15ff-40ed-96e5-6105366b50ce"
    metrics["chuseongbudo"] = [
        {
            "variant": r["variant"],
            "hit_at_1": r["hit_at_1"],
            "hit_at_5": r["hit_at_5"],
            "top1": r["top1"],
            "top5_scores": [round(t["score"], 4) for t in r["top5"]],
        }
        for r in positives
        if r["artwork_id"] == chuseong_id
    ]

    metrics["lee_jung_seob_hwangso"] = (
        "NOT EVALUATED BY IMAGE RETRIEVAL because no verified reusable exact "
        "reference image is available."
    )

    return results, metrics


def write_report(manifest: dict, metrics: dict) -> None:
    o = metrics["overall"]
    lines = [
        "# Offline artwork image-retrieval PoC report",
        "",
        "Evaluation experiment only. Not wired into production.",
        "",
        "## Summary numbers",
        "",
        f"1. PoC artwork count: **{manifest['count']}**",
        f"2. Composition: Korean **{manifest['composition']['korean']}** / Western **{manifest['composition']['western']}** / paintings **{manifest['composition']['painting']}** / objects **{manifest['composition']['object']}**",
        f"3. Embedding model: **{metrics['model']}**",
        f"4. Recall@1: **{o['recall_at_1']:.3f}** (n={o['n']})",
        f"5. Recall@5: **{o['recall_at_5']:.3f}**",
        f"6. Crop Recall@5: **{metrics['by_variant']['crop']['recall_at_5']:.3f}**",
        f"7. Perspective Recall@5: **{metrics['by_variant']['perspective']['recall_at_5']:.3f}**",
        f"8. Lighting Recall@5: **{metrics['by_variant']['lighting']['recall_at_5']:.3f}**",
        f"9. Korean Recall@5: **{metrics['by_region']['korean']['recall_at_5']:.3f}**",
        f"10. Western Recall@5: **{metrics['by_region']['western']['recall_at_5']:.3f}**",
        f"11. Confusable same-group false Top1 rate: **{metrics['confusable_false_top1_rate']:.3f}**",
        f"15. Latency median / p95 (ms): **{metrics['latency_ms']['median']:.3f}** / **{metrics['latency_ms']['p95']:.3f}**",
        "",
        "### Pass gate (fixed)",
        "",
        "- Recall@5 >= 0.85",
        "- no increase in confident false-positive identity after optional VLM verify",
        "- reasonable retrieval latency at PoC scale",
        "",
        f"**Retrieval-only gate (Recall@5): {'PASS' if o['recall_at_5'] >= 0.85 else 'FAIL'}**",
        "",
        "## Lee Jung-seob 〈황소〉",
        "",
        metrics["lee_jung_seob_hwangso"],
        "",
        "## 추성부도",
        "",
        "```json",
        json.dumps(metrics["chuseongbudo"], ensure_ascii=False, indent=2),
        "```",
        "",
        "## Grande Jatte",
        "",
        "```json",
        json.dumps(metrics["grande_jatte"], ensure_ascii=False, indent=2),
        "```",
        "",
        "## Negatives",
        "",
        "```json",
        json.dumps(metrics["negatives"], ensure_ascii=False, indent=2),
        "```",
        "",
        "## Full metrics blob",
        "",
        "See `retrieval_results.json`.",
        "",
    ]
    REPORT_PATH.write_text("\n".join(lines), encoding="utf-8")


def cmd_prepare(_args):
    manifest = load_manifest()
    artworks = manifest["artworks"]
    download_references(artworks)
    queries = build_variants(artworks)
    queries = build_negatives(artworks, queries)
    (POC_DIR / "queries.json").write_text(
        json.dumps(queries, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"prepared {len(artworks)} refs, {len(queries)} queries")


def cmd_embed(_args):
    manifest = load_manifest()
    artworks = manifest["artworks"]
    queries = json.loads((POC_DIR / "queries.json").read_text(encoding="utf-8"))
    model, preprocess, device = load_model()
    print(f"model on {device}")

    ref_paths = [REFS_DIR / f"{a['artwork_id']}.jpg" for a in artworks]
    ref_ids = [a["artwork_id"] for a in artworks]
    ref_emb = embed_paths(model, preprocess, device, ref_paths)
    np.savez_compressed(EMB_PATH, ids=np.array(ref_ids), embeddings=ref_emb)

    q_paths = [ROOT / q["path"] for q in queries]
    q_emb = embed_paths(model, preprocess, device, q_paths)
    np.savez_compressed(
        QUERIES_PATH,
        query_ids=np.array([q["query_id"] for q in queries]),
        embeddings=q_emb,
    )
    print(f"wrote {EMB_PATH.name} ({ref_emb.shape}), {QUERIES_PATH.name} ({q_emb.shape})")


def cmd_eval(_args):
    manifest = load_manifest()
    artworks = manifest["artworks"]
    queries = json.loads((POC_DIR / "queries.json").read_text(encoding="utf-8"))
    ref = np.load(EMB_PATH, allow_pickle=True)
    q = np.load(QUERIES_PATH, allow_pickle=True)
    results, metrics = evaluate(
        artworks,
        queries,
        ref["embeddings"],
        list(ref["ids"]),
        q["embeddings"],
    )
    payload = {"metrics": metrics, "results": results}
    RESULTS_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    write_report(manifest, metrics)
    print(json.dumps(metrics["overall"], indent=2))
    print("Recall@5", metrics["overall"]["recall_at_5"])
    print("wrote", RESULTS_PATH)


def cmd_all(args):
    cmd_prepare(args)
    cmd_embed(args)
    cmd_eval(args)


def main():
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="cmd", required=True)
    for name, fn in [
        ("prepare", cmd_prepare),
        ("embed", cmd_embed),
        ("eval", cmd_eval),
        ("all", cmd_all),
    ]:
        p = sub.add_parser(name)
        p.set_defaults(func=fn)
    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
