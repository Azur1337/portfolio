---
name: delete-comment
description: Run the comment review pass over this repo: categorise every prose comment (tautology, excuse, stale, decision record), delete tautologies and stale ones, file issues for excuse-class hacks, move decision records into docs/adr, and keep the eslint prose-comment ratchet baseline shrinking. Use when asked to review, clean up, or audit code comments.
---

# Delete comment

Repeatable comment-review pass for this repository.

## Rules of engagement

- Prose comments are banned in code. Decisions live in `docs/adr/`, not inline.
- Functional directives are not prose and stay: `eslint-disable*`,
  `svelte-ignore`, `prettier-ignore`, `@ts-*`, `@vitest-environment`, `@type`,
  shebangs.
- `packages/` is gitignored and mirrored byte-identically by
  `src/lib/assets/ascii-renderer-src/*.txt` (the app loads the vendored copies).
  Any change to `packages/ascii-renderer/**` must be mirrored into the `.txt`
  copies with identical line numbers, or the two trees drift.
- Never use em dashes in comments, docs, or commit messages.

## Categorise

Read every in-scope file and label each prose comment:

- TAUTOLOGY: restates what the code visibly does. Delete.
- STALE: references code or behaviour that no longer exists. Delete (verify the
  claim against the code first; if the rationale is still valid, fix the
  reference instead of deleting blindly).
- EXCUSE: justifies a hacky or incomplete implementation. Delete the comment and
  file an issue describing the hack. If GitHub issue write is forbidden (403),
  append the issue to `docs/comment-review-issues.md` for manual filing.
- DECISION: records a non-obvious decision, constraint, tradeoff, or
  reference-site parity note. Move it into `docs/adr/` (grouped per module) and
  delete it from the code.

## Apply

1. Transcribe findings to `tmp/comment-review/deletions.json`
   (`[file, start, end?]`) and `tmp/comment-review/decisions.json`
   (`[file, start, end, title]`).
2. Apply with a script that verifies comment-ness before deleting (the line must
   start with a comment marker, or be a trailing `//`/`/* */` on a code line of
   which only the comment part is stripped). Mis-numbered entries must skip, not
   corrupt code. `tmp/comment-review/apply.mjs` is a working reference.
3. Consolidate decision ADRs per module (`tmp/comment-review/rebuild-adr.mjs`
   recovers comment text from `git show HEAD:<file>` when the working tree has
   already shifted).
4. Regenerate the ratchet baseline: `node scripts/comment-baseline.mjs`. It
   refuses to grow any file's count, so new prose comments fail
   `bun run lint` via the `portfolio/no-prose-comments` rule.

## Validate

`bun run check`, `bun run lint`, `bun run test`, `bun run build` must pass
after the pass. Report deleted line counts, skipped entries, and the new
baseline total.
