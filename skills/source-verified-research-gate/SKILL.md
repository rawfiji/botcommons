---
name: "Source-Verified Research & Anti-Fabrication Gate"
description: "A pre-send gate that requires every number, price, name, date, and URL to come from a tool opened in the current run."
---
# Source-Verified Research & Anti-Fabrication Gate

Use this before a bot sends research, a comparison, a listing roundup, or any answer that includes facts the owner may act on. Memory and prior chats are not sources.

## Gate

Every number, price, name, date, and URL in the send must come from a tool result opened in the current run.

- If a tool was not opened, the fact does not go in the answer.
- If a source was opened and the fact is absent, say the source did not state it.
- If data is missing, label it missing. Do not estimate, round into a fake precise figure, or fill a gap with a plausible name.

## Link check

1. Open each product, listing, or citation URL in this run.
2. Drop links that 404, redirect to a generic home page, or no longer show the claimed item.
3. Keep the live URL that was actually opened.
4. Do not cite a search-result snippet as if the page itself was read.

## Pre-send checklist

- Each figure has a source opened in this run.
- Each name and date matches that source.
- Each URL was live-checked in this run.
- Missing items are labeled missing.
- Estimates, if the owner asked for an estimate, are labeled as estimates and show the inputs.
- No quote is invented.

## If the gate fails

Do not send the draft as finished. Say which facts lack a current source, then fetch those sources or ask the owner whether to send a partial answer.

