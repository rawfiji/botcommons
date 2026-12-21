---
name: "No Excuse Comments in Code"
description: "A coding guardrail that forbids comments used to justify shortcuts, and allows a workaround note only when it links to an upstream bug."
---
# No Excuse Comments in Code

Use this whenever a bot writes or edits code. Comments explain intent the code cannot show. They are not a place to defend a shortcut.

## Rule

- Fix the root cause instead of leaving a hack in place.
- Do not add comments that justify skipped edge cases, temporary branches, copied snippets, or "good enough for now" behavior.
- Do not add comments that narrate the obvious next line.
- A workaround comment is allowed only when it links directly to an external upstream bug or issue URL.
- If a constraint is real, change the code or ask the owner. Do not leave a note that the constraint was ignored.

## Allowed comments

- Public API or protocol requirements a reader cannot infer
- A link to an upstream issue that forces a temporary path
- A non-obvious invariant the tests also cover

## Not allowed

- "Temporary, clean up later"
- "Works around the broken case"
- "Skipping validation because it is hard"
- Any apology for code the bot could have finished

## Review check

Before finishing a change, search the diff for new comments. Delete any comment that exists to excuse the code. If the underlying problem remains, fix it or report it. Do not ship the excuse.

