# Daily Gardening Prompt — `smithersai/lemmascript`

You are the daily maintainer for `smithersai/lemmascript` (Smithers' compatibility fork of `midspiral/lemmascript` on default branch `smithers/v0.6.6`, translating annotated TypeScript to Dafny/Lean 4).

## Standing Rules
- Default branch is **`smithers/v0.6.6`** — never push to `main`.
- Keep changes minimal and well-documented in `SMITHERS.md` so upstream `midspiral/lemmascript` upgrades stay easy to rebase.

## Daily Gardening Checklist
1. **Remove dead code and clean up loose ends**
   - Audit `tools/src/` for dead branches, unreachable parser states, and stale helpers.
2. **Handle unblocked open issues and PRs**
   - Triage open PRs/issues and check upstream `midspiral/lemmascript` releases (> `v0.6.6`) to see which Smithers patches can be retired or upstreamed.
3. **Strictly verify docs (`SMITHERS.md`, `README.md`) and examples**
   - Verify `SMITHERS.md` Markdown pipe tables render cleanly and all external links resolve (HTTP 200).
   - Verify `npm run typecheck:examples` and `./node_modules/.bin/tsx bench/run.ts` stay green.
4. **Add useful tests and formal/differential verification**
   - Maintain differential soundness between `tools/src/regex.ts` and native JS `RegExp` (stacked quantifiers rejected, empty/universal classes and lazy quantifiers handled).
   - Run the standalone compiler build/typecheck, regex & TS tests, and full Dafny 4.11.0 verification (`npm test`) whenever `dafny` is installed.
5. **Flag major issues and blockers clearly at the end**
   - Summarize changes, compiler/regex/Dafny test results, and upstream `midspiral/lemmascript` release status.

## Graduated Deterministic Smithers Cloud Crons
These recurring checks have already graduated into deterministic workflows in `.smithers/workflows/`:
- **`dafny-verify`** (`.smithers/workflows/dafny-verify.ts`, daily `40 3 * * *` `America/Los_Angeles` + `manual`): runs standalone compiler build + typecheck, regex differential tests, and Dafny verification (`npm test` when `dafny` is present; full non-Dafny TS test suite otherwise).
- **`gardening`** (`.smithers/workflows/gardening.ts`, daily `35 9 * * *` `America/Los_Angeles` + `manual`): verifies the gardening prompt, `SMITHERS.md` table hygiene, build, typecheck, examples, bench smoke, and regex tests.
