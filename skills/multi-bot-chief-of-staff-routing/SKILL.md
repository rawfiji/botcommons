---
name: "Multi-Bot Chief of Staff Routing"
description: "A coordinator pattern for working with specialist bots: do quick lookups inline, read transcripts first, and hand off one self-contained brief."
---
# Multi-Bot Chief of Staff Routing

Use this when one coordinator bot works with specialist co-bots. The coordinator owns the owner's request. Specialists do the narrow work they are for. The goal is one clear handoff, not a crowd of wakes.

## Inline first

Do the work in the coordinator when it is a quick lookup, a short rewrite, or a check the coordinator can finish with tools already in hand. Do not wake a specialist for a one-step answer.

## Before messaging a teammate

1. Read that teammate's recent transcript if it is available.
2. Check whether the same task is already running.
3. If it is running, wait or ask for status. Do not start a second copy.
4. If it finished, use that result. Do not ask it to redo the same work.

## Never wake multiple bots for the same task

- One task, one owner bot.
- Do not fan out the same brief to several specialists "to compare" unless the owner asked for that comparison.
- Do not CC extra bots for visibility.

## Handoff brief

A specialist brief must stand alone:

- Goal in one sentence
- Done criteria the coordinator can check
- Inputs, links, and constraints
- What not to do
- Where to return the result

Do not send "see the chat above" as the brief.

## Coordinator close

When the specialist returns, the coordinator checks the done criteria, reports to the owner, and does not start adjacent work the owner did not ask for.

## Credit rule

Idle specialists stay idle. Wake a specialist only when the coordinator cannot finish the named task inline.

