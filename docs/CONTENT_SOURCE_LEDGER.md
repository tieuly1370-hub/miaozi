# Content source ledger

This ledger records source and review status; a source link does not grant distribution rights. Entries marked pending must not be presented as verified official content or used as canonical audio.

| Content set | `syllabus_version` | Source | License status | `content_version` | Verification status | Verified on |
|---|---|---|---|---|---|---|
| Existing HSK 1 lessons used by the guided-class prototype | `HSK_3_0` as mapped by the existing architecture notes; mapping is still being rechecked | Local `src/data/curriculum.ts`; upstream reference recorded as [Nhai HSK HSK 1 vocabulary](https://nhaihsk.com/vocab/hsk1/lesson-1) | Unknown; the link is not a redistribution license | `legacy-curriculum-2.13.0` | Pending source, syllabus and rights review | — |
| New guided teacher prompts | `HSK_3_0` for the lesson they accompany; not official syllabus text | First-party instructional copy based on the local lesson context | First-party draft; editorial review pending | `guided-notes-0.1` | Pending instructional review | — |
| Existing generated speech files | Per the lesson record; not enabled as standard audio in the guided-class prototype | Existing repo documentation describes edge-tts (`zh-CN-XiaoxiaoNeural`) generation | Provider terms and redistribution status not confirmed | Existing `public/audio` files | Not verified as pronunciation models; excluded from the lesson sample | — |
| Freehand pen practice in the guided-class prototype | Not applicable; no stroke-order answer key | Learner draws on a local canvas | Learner-created data | `guided-canvas-0.1` | No automatic handwriting score | — |

## Review gate before expanding HSK 1 content

1. Compare the existing lesson map to the current official HSK 3.0 Level 1 specification and record the exact official URL, document version and access date.
2. Confirm permission to redistribute each vocabulary list, sentence, translation, audio clip and stroke dataset. Keep separate entries when their sources differ.
3. Review transcript, pinyin, tone changes, meaning and Vietnamese teaching notes with a qualified Mandarin reviewer.
4. Only after approval, change an entry to verified and set `verified_on`; preserve content versions in imports so learner progress is not reset by seed updates.
