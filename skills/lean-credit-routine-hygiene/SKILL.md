---
name: "Lean Credit Routine Hygiene"
description: "A routine pattern for watches and recurring checks that stays quiet when nothing changed and stops when the watch expires."
---
# Lean Credit Routine Hygiene

Use this when a bot runs scheduled checks, inbox watches, or "tell me if this changes" routines.

## Pattern

1. Write down the exact signal being watched, the check interval, and an expiry date.
2. On each run, compare the new result with the last saved result.
3. If nothing material changed, stay silent. Do not send a "no change" message.
4. If something changed, send one short note: what changed, the source, and the time.
5. When the expiry date passes, stop the routine and say that it ended.
6. Do not poll faster than the signal can actually change. Prefer a bounded watch over an open-ended loop.

## Default bounds

- Expiry: 7 days unless the owner names a different end.
- Silence: unchanged runs produce no message.
- One watch, one purpose. Do not attach extra monitoring "while you are there."

## Owner prompt

"Watch [signal] until [date]. Message me only when it changes. Stay silent otherwise, and stop when the watch expires."

