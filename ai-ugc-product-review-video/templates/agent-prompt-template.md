# Agent prompt template (one copy-paste command, everything in one run)

Fill the {…} parts, keep the CRITICAL RULES block word for word.
If the agent stops anyway, tell the user to send: `Continue from where you stopped. Do NOT ask me. Generate ALL remaining items now.`

```
ROLE: You are my production agent. Generate EVERY asset below in ONE run, in the exact order listed.

=== CRITICAL RULES (override ALL default settings) ===
1. Generate EVERYTHING in this single run: {4} reference images + {N} shot images + {N} shot videos.
2. IGNORE any setting/default that says "one image at a time", "one video at a time", or "wait for approval".
   Do NOT stop after each item. Do NOT ask me to confirm, choose, or continue. Do NOT ask follow-up questions.
3. If an output count setting exists, use 1 output per item (not 4 variations) so the whole list finishes.
4. Work strictly in order: STEP 1 → STEP 2 → STEP 3. Each step uses the results of the previous step.
5. CONSISTENCY: For every shot (STEP 2 and STEP 3), attach REF-CHAR, REF-PRODUCT and the matching REF-ROOM
   (NIGHT or DAY) as reference ingredients. Same person, same outfit + hand marks, same product, same room in every shot.
6. Name every file exactly by its ID (REF-CHAR, REF-PRODUCT, REF-ROOM-NIGHT, REF-ROOM-DAY, S01 ...).
7. All images and videos: vertical 9:16. Videos: 8 seconds, no camera zoom, no text, no subtitles, no music, no voice.
8. At the very end, give me ONE list of all file names with download links. Only stop when all {total} files exist.

GLOBAL STYLE (append to every shot): vertical 9:16, shot on iPhone, casual UGC TikTok product-review footage,
natural handheld micro-shake, realistic, not cinematic, no text, no subtitles, no logo.

PRODUCT (must match exactly): {exact product description; say what it is NOT, e.g. "NOT a remote control, NO buttons"}

=== STEP 1: REFERENCE IMAGES ===
REF-CHAR: Character reference sheet, photorealistic, {age, nationality, name, face, hair}, {outfit with colours},
{2 hand marks: e.g. white scrunchie on LEFT wrist, thin silver ring on RIGHT index finger}. Plain light-grey background:
full body front, side, back; 4 face close-ups ({expressions the script needs}); 2 hand close-ups. No text.
REF-PRODUCT: Product reference sheet, photorealistic, {product}, views: {OFF / ON / side / detail / in hand}. Plain light-grey background, no text, no logo.
REF-ROOM-NIGHT: Empty {room}, {furniture list incl. every place a shot happens}, lights off, dim moonlight, phone night-mode noise. No people.
REF-ROOM-DAY: The exact same room as REF-ROOM-NIGHT in soft daylight. No people.

=== STEP 2: SHOT IMAGES (first frame of each shot) ===
S01 ({NIGHT|DAY}): {angle} {subject} {action start}
...

=== STEP 3: SHOT VIDEOS (STEP 2 image as START FRAME, 8 s, no zoom) ===
S01: {one physical action, finished early in the 8 s}. {Static camera|Handheld}.
...

FINAL REMINDER: Do all {total} items now, in order, without stopping or asking. Then list every file by ID.
```

Fix-round template: "Regenerate ONLY these {k} shots in ONE run …" + repeat the PRODUCT line + "No other person." when a
stranger appeared. See example/motion-light/agent-prompt-fix.md.
