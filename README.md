# Aptitude Arena

Placement and GATE-level aptitude practice. It is a **static site**: only files, no server and no database.
So there is nothing to crash, sleep or pay for as long as the host keeps its free plan.

## Change the site without Claude

Everything below works from a phone or laptop, on github.com.

1. Open the file, tap the pencil, edit, then **Commit changes**.
2. Vercel and Render see the commit and rebuild by themselves in a few minutes.
3. If the build fails, the old site stays live. Undo with **History > Revert**.

| I want to | Edit |
|---|---|
| Add my own questions | `src/data/my_questions.js` (copy the example block) |
| Change colours | the top of `src/index.css` |
| Add a formula | `src/data/formulas.js` |
| Add a shortcut | `src/data/shortcuts.js` (first way), `src/data/ways.js` (second way), `src/data/tricks.js` (popular tricks, video links) |
| Add English words | `src/data/english.js` |
| Change a company page | `src/data/companies.js` |
| Add or resize mock papers | `src/data/papers.js` |
| Change a page | `src/pages/` |

Any AI tool or developer can work with this code. It is normal React.

## Deploy

- **Vercel:** Add New > Project > import this repository > Deploy. `vercel.json` has the settings.
- **Render:** New > Blueprint > choose this repository > Apply. `render.yaml` has the settings. Use a *static site*, not a *web service* (free web services go to sleep).

Use one of the two links every day and keep the other as a spare, because each address keeps its own progress.

## Your progress

Saved in your browser, with a second automatic copy for each of the last 7 days. It is not sent to any server.
Clearing site data deletes both, so use **Settings > Download a backup** every two weeks. To change device or address, restore that file there.

Two optional online helpers: `dictionaryapi.dev` (word meanings) and `languagetool.org` (grammar). If they stop one day, everything else still works.

## Run it on a laptop

    npm install
    npm run dev       # work on it
    npm run build     # makes dist/, which any static host can serve
    npm run verify    # checks every question
    npm run bank      # rebuilds generated questions (needs Python 3)

## Where things are

- `src/data/` questions and lessons. `bank.js` is the only door to them. IDs look like `profit_loss.3.2`.
- `src/data/more.js`, `more_logic.js`, `more_visual.js`, `more_core.js` extra question types. Add new ones at the END of a topic list. Never change the order, because IDs count positions.
- `src/data/more_tech.js` SQL, DSA, OOP, web, cloud, communication and game-style questions. `more_reading.js` passages. `coding2.js` coding problems. `speak.js` lines of the communication test.
- `src/data/more_assess.js` number matrices and critical thinking. `src/games/puzzles2.js` makes the assessment games; `scripts/check_games.mjs` proves they can be solved.
- `src/data/gate.js` GATE-level questions: normal, `nat` (type a number) and `msq` (choose all).
- `src/lib/engine.js` scoring, revision, statistics. `plan.js` today's plan. `store.js` saving. `copies.js` automatic copies.
- `src/components/Runner.jsx` the exam engine and its timers.
- `public/py/` Skulpt, a small Python interpreter (see its LICENSE.txt). `public/sw.js` offline support.

Questions were written for this app. They are not real or leaked exam questions.
