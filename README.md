# AlgoThrive

Visual data structures and algorithms for students — learn DSA by watching it move on animated graph paper.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What's included

Every visualizer runs as an animation you control: play, pause, step forward and back, change speed, and enter your own input.

| Topic | Covers |
| --- | --- |
| **Sorting** | Bubble, Selection, Insertion, Merge, Quick, Heap, Shell, Counting, Radix, Bucket, Cocktail, Gnome. Merge and Quick Sort animate as recursion trees. |
| **Searching** | Linear, Binary, Jump, Interpolation, Exponential, Ternary, with a movable pointer, a shrinking `lo…hi` window and a target you choose. |
| **Two Pointers & Sliding Window** | Pair with target sum, remove duplicates, max sum of k in a row, shortest subarray with sum ≥ target, longest substring without repeats. |
| **Hashing** | Separate chaining, linear probing, Two Sum with a hash map, most frequent element. |
| **Linked Lists** | Insert, delete, reverse, and cycle detection with slow and fast pointers. |
| **Trees** | BST insert, delete, in/pre/post-order traversals, AVL rotations. |
| **Graphs** | BFS, DFS, Dijkstra's shortest path and topological sort (Kahn's algorithm), on edges you type in. |
| **Recursion** | Factorial, GCD, Fibonacci, Tower of Hanoi, shown as a call stack and a call tree. |
| **Stacks & Queues** | Push / pop and enqueue / dequeue from a script of operations you write. |

### Predict mode

The **Predict** button next to the step slider turns any run into a quiz: playback stops before key steps (at most 10 per run) and asks what happens next, hiding the note and highlighted code line that would give it away. Questions are worked out from the frames in [`lib/predict.ts`](lib/predict.ts).

### Code tabs

Next to the pseudocode, each algorithm has **C++, Java and Python** tabs. The line executing in the animation is highlighted in whichever language is open, and the chosen language is remembered across pages. A **Copy** button copies the implementation.

Implementations live in [`lib/code/`](lib/code/). Each line is prefixed with the pseudocode line(s) it implements:

```
0|for (int i = 0; i < n - 1; i++) {
3|  swap(a[j], a[j + 1]);
 |}
```

`3|` means "highlight this line while pseudocode line 3 runs"; ` |` means never highlight. Use `4,5|` for a line that covers two pseudocode steps.

### Shareable links

Each visualizer writes its input into the URL, and **Copy link** copies it, so a student can send the exact run they are looking at:

| Page | Query |
| --- | --- |
| Sorting | `?arr=8,3,11,6` |
| Searching | `?arr=2,4,6,9&target=6` |
| Linked Lists | `?values=12,25,40&args=33,2` |
| Two Pointers | `?values=2,3,5,7&args=10` or `?values=abcabcbb` |
| Hashing | `?values=15,11,27&args=7` |
| Graphs | `?edges=A-B,A-C,B-D&start=A` (`A-B:4` for weights, `A>B` for arrows) |
| Trees | `?values=50,30,70&target=40` |
| Recursion | `?args=48,18` |
| Stacks & Queues | `?ops=push+5,push+3,pop` |

Invalid or out-of-range values are ignored and the default input is used.

### AI tutor (optional)

On every visualizer, an **Ask AI tutor** button floats in the bottom-right corner. It opens a popup over the page (a bottom sheet on phones) where a student can pause on any step and ask about it ("Why did 9 and 4 swap?"). It runs on the student's **own free Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey). The site works fully without one.

- **A popup, not a page section:** there's no backdrop, so the playback controls stay clickable while it's open. Escape or the ✕ closes it. Closing doesn't lose anything: the chat is kept, and an answer in progress keeps streaming. A dot on the button shows that the tutor is working or has a new answer.

- **Grounded answers:** each question is sent with the step on screen: caption, the pseudocode line running, the highlighted lines in the code tab being viewed, and the step's data as JSON. Follow-up questions include the last few messages.
- **It acts, not just answers.** The tutor is an agent using Gemini function calling. It can:
  - jump to a step (`go_to_step`)
  - search the steps for moments like "swap" or "found" (`find_steps`)
  - play or pause the animation
  - load a new input (`set_input`), validated by the same rules as the input boxes
  - switch the code tab (`show_code`)
  - open another algorithm, optionally with an input (`open_algorithm`)

  Each action appears in the chat as it happens. After an action, the agent receives the new step's state and explains it. If it opens another page, the conversation carries over and the answer continues there.
- **The agent loop** runs up to 6 act → observe rounds per question. Each model turn, including its `thoughtSignature` parts, is sent back exactly as received, which newer Gemini models require. Tools and input loaders are in `lib/tutor/agent.ts`.
- **No backend:** the browser calls Google's API directly. The key is stored in `localStorage` under `algothrive:tutor` and is sent only to Google, in the `x-goog-api-key` header.
- **Model choice:** when a key is connected, the app lists the models it can use and picks the first stable Flash-Lite / Flash model that answers. Nothing is hardcoded, because Gemini model names change often.
- **Answer language:** English, Tenglish or Telugu.
- **Clear errors:** messages for an invalid key, the free-tier limit (with a retry time), a model that's no longer available, and network failures.

The code is in `lib/tutor/` (API client and prompt) and `components/tutor/` (panel, key setup, Markdown renderer).

## Tests

```bash
npm test          # run once
npm run test:watch
```

The tests in `tests/` check that every visualizer tells the truth, on hand-picked edge cases plus seeded random inputs within the input limits:

- **Sorting:** every algorithm ends sorted, and every algorithm marked stable really is.
- **Searching:** every target from 1 to 20 is found or reported missing correctly.
- **Trees:** the tree stays a valid BST in every frame, insert/delete/traversals match a reference BST, and AVL rotations never corrupt links.
- **Recursion:** results are correct, and Tower of Hanoi makes only legal moves, 2ⁿ − 1 of them.
- **Stacks & Queues:** results match a plain array.
- **Linked Lists:** results match a plain array, no node is lost mid-insert, and a cycle is found exactly when there is one.
- **Two Pointers & Sliding Window:** every answer matches a brute-force check over all pairs, windows or substrings.
- **Hashing:** chaining and probing tables match a plain implementation, and Two Sum and counting match direct counts.
- **Graphs:** BFS distances, DFS order, Dijkstra's distances (checked against Bellman-Ford) and topological order (checked against a DFS cycle test).
- **Predict mode:** every page asks at least one question, and the right answer is always among the options.
- **Inputs:** input and shared-link parsing.
- **Code tabs:** the C++/Java/Python line tags point at real pseudocode lines, and every step the animation shows highlights some code.

Run them before deploying.

## Feedback and channel links

Both live in `lib/site.ts`, and each link stays hidden until it is filled in:

- **`SOCIAL_LINKS`:** the YouTube and Instagram URLs shown in the footer.
- **`FEEDBACK_FORM`:** a Google Form, opened by "Send feedback" in the footer, "Report a wrong step" on every visualizer and "Report this problem" on the error page. Reports arrive with the page URL (input included), the step and its caption filled in. The comment above it explains how to get the form's `entry.…` ids.

## Deploying

The site lives at **https://algo.arsthrive.com** (`PRODUCTION_URL` in `lib/site.ts`). Production builds use it for canonical URLs, social preview image URLs, `robots.txt` and `sitemap.xml`; `npm run dev` uses localhost, and `NEXT_PUBLIC_SITE_URL` overrides both. Site name, colours and the per-page metadata helper are in `lib/site.ts` too.

- **Social previews:** `opengraph-image.tsx` next to each page renders a 1200×630 card from `lib/og.tsx` at build time, one per topic and one per algorithm.
- **Icons:** `app/icon.svg` is the source design; `app/favicon.ico`, `app/apple-icon.png` and `public/icons/*` are PNG/ICO renders of it.
- **Security headers:** `next.config.ts` sets a Content Security Policy that only lets the browser connect to this site and Google's Gemini API (for the tutor), plus HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy`. If you add analytics or another API, add its origin to `connect-src` (and `script-src` if it loads a script).

## Project layout

- `app/` — routes; each topic has an index page and a `[slug]` page per algorithm
- `lib/<topic>.ts` — algorithm metadata, pseudocode, and the step-by-step frame builders
- `lib/code/` — C++ / Java / Python implementations mapped to pseudocode lines
- `lib/guides/` — the study notes under each visualizer (complexity cases, when to use it, interview questions); each `summary` is also the page's search description and must stay under 160 characters (a test checks)
- `assets/fonts/` — Archivo files used to draw the social preview cards
- `lib/inputs.ts` — input validation shared by the controls and the URL reader
- `hooks/` — frame players per topic, `useUrlSync`, `useCodeTab`
- `components/` — canvases, controls, and the shared pseudocode/code panel
