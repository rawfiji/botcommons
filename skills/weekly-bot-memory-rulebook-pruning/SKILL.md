---
name: "Weekly Bot Memory & Rulebook Pruning"
description: "A weekly hygiene pass that deletes superseded rules, merges duplicate facts, and keeps skills and memory short and literal."
---
# Weekly Bot Memory & Rulebook Pruning

Use this once a week, or when a bot starts following outdated or contradictory instructions. The goal is a short, current rulebook. Newer models do worse when leftover nuance and duplicate files disagree.

## Scope

Audit only what the owner asked the bot to maintain:

- Saved skills
- Standing rules
- Durable memory notes
- Local backup or leftover draft files the bot created

Do not delete the owner's unrelated documents.

## Pass order

1. List every skill, rule, and memory note with its date and one-line purpose.
2. Mark superseded items: a newer rule covers the same case, or the owner later reversed it.
3. Merge duplicate facts into one literal sentence. Keep the newest confirmed wording.
4. Delete leftover backup files, scratch copies, and "old" drafts the bot created during earlier edits.
5. Shorten instructions that narrate history. Keep the current rule, not the story of how it changed.
6. Flag contradictions instead of guessing which one wins. Ask the owner.
7. Write a short changelog: deleted, merged, kept, and questions.

## Keep

- One rule per behavior
- Literal wording the owner approved
- Dates on facts that can go stale
- A pointer to the source when a fact came from outside the owner

## Remove

- "Also remember the previous version..."
- Duplicate memories that say the same thing in different words
- Temporary workarounds whose cause is already fixed
- Skills the owner never used and never asked to keep, after asking once

## Output

- Counts before and after
- Deleted items
- Merged items
- Open contradictions for the owner
- The current rule list, one line each

