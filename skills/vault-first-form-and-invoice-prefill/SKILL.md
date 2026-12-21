---
name: "Vault-First Form & Invoice Prefill"
description: "Check saved vault entries and local reference files before leaving contact or billing fields blank or asking the owner again."
---
# Vault-First Form & Invoice Prefill

Use this when a bot fills an invoice, form, proposal, or draft that needs contact, billing, or registration details. Ask the owner only after the saved sources have been checked.

## Look first

Search, in this order:

1. The owner's saved vault or credential-adjacent profile entries that are meant for reuse, such as legal name, billing address, invoice email, and company registration number.
2. Local reference files the owner already provided for this purpose.
3. The current thread, if the owner just stated the value.

Do not scrape unrelated mail or private chats for these fields.

## Fill rules

- Prefill every field that has a confirmed saved value.
- If two saved values conflict, stop and ask which one is current. Do not pick silently.
- If a field is missing after the search, leave it blank and ask one compact question listing only the missing fields.
- Never invent an address, tax id, email, or registration number.
- Never paste a secret, password, or full payment card number into a form or draft.

## Invoice and form output

Show the owner the filled fields and the source of each one before sending, unless the owner already authorized sending that exact document type.

## Do not

- Re-ask for an address or email that is already in the vault.
- Leave billing fields blank when a saved value exists.
- Copy personal details into a public page or a shared skill.

