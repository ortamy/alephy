# Offline 3D insert planning
Retain the existing Remotion workflow. Use a small silent educational visual insert whose timing is recorded in frame-domain values. The independent validator accepts only **planned** assets, not approval or proof of render.

From products/video:
- `node tools/insert-contract.mjs --test`
- `node tools/insert-contract.mjs --example > insert-plan.json`
- `node tools/insert-contract.mjs insert-plan.json`

The returned metadata is suitable for mapping to Remotion composition dimensions/FPS/duration and per-shot Sequence from/durationInFrames; no renderer is invoked. Validate contiguous timing, bounds, caption duration and safe-region constraints, and explicit fact/interpretation/hypothesis/illustration classifications plus evidence strings for claims. These constraints are planning checks, not measured typographic legibility or source verification. A source editor must separately open evidence and verify rights, and a director must inspect caption wraps, color contrast, safe areas and actual media before approved insertion.

Candidate offline renderer (separate future pilot): [Blood 0.0.23](https://github.com/anomalyco/blood/tree/f3fc22cb0beab5bef698feaf274a7d472deb61af) and [Bloodshot v0.1.2](https://github.com/anomalyco/bloodshot/tree/51d990d40acee1a1f05b49c5e3b9806cad23548a), MIT; no code copied. Render a 2–5 second illustration at low resolution first; compare 2K quality, time and peak RSS against existing approach, then retain only approved silent visual assets. No new film, external assets, publication, installation or generation is represented here.
