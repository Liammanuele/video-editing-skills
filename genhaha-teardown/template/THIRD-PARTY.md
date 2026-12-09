# Third-party material shipped with the teardown kit

| What | Files | Licence | Checked how |
|---|---|---|---|
| IBM Plex Sans Thai SemiBold, unmodified TTF | `fonts/IBMPlexSansThai-SemiBold.ttf`, `fonts/OFL-IBMPlexSansThai.txt` | SIL Open Font License 1.1 (© IBM Corp., Reserved Font Name "Plex") | Name table read from the binary on 2026-11-22: nameID 0 "Copyright 2019 IBM Corp.", nameID 13 "This Font Software is licensed under the SIL Open Font License, Version 1.1"; OFL text shipped next to it |
| IBM Plex Sans Thai Bold, unmodified TTF | `fonts/IBMPlexSansThai-Bold.ttf` | SIL Open Font License 1.1 | Byte-identical (md5) to the copy shipped in the blueprint skill, whose name table was read earlier |
| JetBrains Mono 400 / 700, WOFF2 | `fonts/JetBrainsMono-400.woff2`, `fonts/JetBrainsMono-700.woff2`, `fonts/OFL-JetBrainsMono.txt` | SIL Open Font License 1.1 ("Copyright 2020 The JetBrains Mono Project Authors") | OFL text read; 700 is byte-identical to the blueprint copy; the name table inside the compressed WOFF2 was **not** read (no decompressor at hand) |
| GSAP 3.x | `vendor/gsap.min.js` | GreenSock standard licence (header in the file) — the same file every template in this repo ships; HyperFrames uses it as its timeline engine | Header read; terms not re-reviewed here |
| HyperFrames 0.8.153 | not bundled (`npx hyperframes` at render time) | Apache-2.0 | – |

Everything else (`kit/td-lib.js`, `kit/td-parts.js` — all 49 parts and the 6 product presets are geometry written in code —, `kit/td-kit.js`,
`kit/td-validate.js`, `kit/td.css`, the scripts) is original code written for this skill. No images, no photos, no emoji, no logos,
no brand names, no external URLs at render time.

Style grammar: after the LemoLab "Exploded Teardown" style prompt (MIT) bundled in the open-source cinecode project.
Used as a guide only (layers lifted on one axis with even gaps, numbered leader labels in a column on the free side, one accent for
indices and measured things, neutral dark sweep, camera that keeps moving, "say it is a model when there are no CAD files"); no text or
code copied. The spec's three.js PBR pipeline (AO, DOF, bloom, HDRI) is deliberately replaced by 2D fake depth (light style).
<!-- genhaha:af4ccaa76026 -->
