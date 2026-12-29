# Project pages

How to make the page of a project in this portfolio. `/meyha/` is the reference
(`src/components/MeyhaPage.astro`), and `/angel/` shows the same idea for a game.

A page exists so that someone who cannot run the project still understands what was achieved and how
it works. Make one when the project has something to show moving and at least one problem worth telling.

## What it includes

In this order. Leave out a section when there is nothing true to say in it.

1. **Opening.** Name, two sentences on what it is and what it does, the stack in one line, and a short
   silent loop of the best moment. The loop has to be visible without scrolling.
2. **Full demo.** One real, uncut take, with sound if the project has any. Say what happens in it.
3. **How it works.** A diagram that follows one action from start to end.
4. **The interesting problems.** One section each, two to four in total: what went wrong, why, and what
   solved it. This is the heart of the page.
5. **Details worth seeing.** States, gestures, themes, variants.
6. **Other screens**, if it works on phones.
7. **A result in figures**, before and after.
8. **Links and credits.** Back to projects, contact, code or live site, and the author and licence of
   everything made by others.

## Videos

- **Always whole and rectangular.** Never cropped into a circle or a bubble: the picture is what people
  came to see.
- **The glass goes only on the edge.** Import `src/styles/glass.css`, wrap the video in
  `<div class="pane">…<i class="rim"></i></div>` and call `turnRims()` from `src/liquid/rim.ts`. The rim bends the light of the outer few pixels and must not cover anything that matters.
- **Two kinds, never mixed:**

  | | Loop | Demo |
  | --- | --- | --- |
  | Length | 5 to 15 s | up to 90 s |
  | Sound | muted | yes, if the project has it |
  | Attributes | `muted loop playsinline preload="metadata" data-loop` | `controls playsinline preload="none"` |
  | Starts | when it comes into view, and pauses when it leaves | when the visitor presses play |

- Nothing plays sound without a press. A loop that has sound offers a button to turn it on.
- With `prefers-reduced-motion`, loops do not start and show their controls.
- Every video has a `poster`, a `width` and `height`, and an `aria-label` that says what is seen.
- A graph beside a video is synchronised with it, and drawn from that same recording.

### Recording

- Record only the site or the app, never the whole screen, and take the sound from the app itself, not
  from the system. No notifications, personal tabs, music or private data.
- Record at 1600x900 or more, with real use: real answers, real waiting times. Trim the ends only.
- Use a clean profile and invented data where there are accounts.

### Export

H.264, 30 fps, 1440 wide, `yuv420p`, `+faststart`. Aim for under 2 MB per loop and 8 MB per demo:

```sh
ffmpeg -i take.webm -vf "fps=30,scale=1440:-2" -c:v libx264 -preset medium -crf 25 \
  -pix_fmt yuv420p -movflags +faststart -an public/videos/<project>-<name>.mp4
```

- With sound, replace `-an` with `-af loudnorm=I=-17:TP=-1.5 -c:a aac -b:a 128k`.
- If buttons jump to moments of the video, add `-g 15`; otherwise the jump is slow and lands late.
- The poster is `public/videos/<project>-<name>.webp`, from a frame that explains the video on its own.

## Captures

- `public/images/projects/<id>/1.webp`, `2.webp`...: 1600x900, the main one first, with its subject near
  the centre because the gallery shows it inside a bubble.
- `public/images/projects/<id>/making/`: everything else on the page.
- Of a person or character, choose frames with the eyes open and the gesture clear.

## Diagrams and graphs

- Built with HTML, CSS or inline SVG, not as pictures, so that they are sharp and can be translated.
- Each part has an icon, a name and one line on what it does. Brand marks come from Simple Icons; line
  icons for everything else.
- One colour per direction or role, the same across the whole page. Movement shows direction.
- On phones the diagram goes down the screen instead of shrinking.
- A graph has a `role="img"` with an `aria-label` that tells its conclusion.
- **Only measured data.** Write down how each figure was obtained in the comment at the top of
  `src/data/<project>.ts`. If something is an approximation or has a limit, the page says so.

## Writing

- In Spanish and English, with the texts in `src/data/<project>.ts`.
- First person, plain and concrete.
- Titles are short and natural names of one to five words ("La idea", "Cómo funciona", "Rendimiento"),
  not slogans or sentences, and the same kind of section has the same title on every page.
- Explain the problem before the solution, and name a tool only when it helps to understand.
- No praise for the project and nothing that cannot be shown.
- **Prose, not telegrams.** Join related ideas with connectors, commas and subordinate clauses instead of
  cutting them into short sentences. A paragraph has two or three developed sentences (about 45 to 90
  words), and never a row of sentences of fewer than ten words.
- Captions and labels are phrases, without a full stop. A full stop closes a complete idea.
- Each page speaks from its own date: it does not name projects or knowledge that came later, and
  neither the text nor the demo data mention dates or updates. The date goes only at the foot.
- **Review the grammar of every text, in both languages, before finishing**: read it aloud, check agreement,
  accents and punctuation, and rewrite whatever sounds clipped.

## Adding one

1. `src/data/<project>.ts`, `src/components/<Project>Page.astro`, `src/pages/<project>/index.astro` and
   `src/pages/es/<project>/index.astro`.
2. In `src/data/projects.ts`: `page`, `shots`, `stack` and both descriptions.
3. If the main capture changed, set its horizontal centre in `CROPS` (`src/liquid/gallery.ts`) and run
   `python3 tools/build_gallery.py`.

## Before publishing

- [ ] `bun run build` passes and the browser console is clean.
- [ ] Seen at 1440 and at 390 wide, in both languages, with no sideways scrolling.
- [ ] Every text was reviewed for grammar and none of its paragraphs is a row of short sentences.
- [ ] Every video plays, the demo has sound and every button does what it says.
- [ ] Works with the keyboard and with reduced motion.
- [ ] Licences allow showing everything that appears, and the credits are there.
- [ ] The linked repository is public, with no keys and no files that may not be redistributed.
