# Contributing to DAILY BUGLE

## Ground rules
- Never commit secrets, API keys or passwords. Use GitHub secrets.
- Never fabricate news, quotes, statistics, experts or source links.
- Respect robots directives and paywalls when adding sources: RSS endpoints only.

## Adding a source
Edit `content/sources.json` with `{ name, url (RSS), category, tier }`, where
`tier` is `primary` (official newsrooms and regulators), `wire` (established
publications) or `secondary` (aggregators, lowest weight). Run `npm run collect`
and confirm the new source reports `ok` in `content/logs.json`.

Discovery-only sources (like There's An AI For That / TAAFT) use
`"tier": "discovery"` plus `"role": "discovery"`. Their items are never
published as articles: the pipeline queues them in `content/discovery.json`
as leads. Verify a lead against the primary source and link that primary
source before publishing anything based on it.

## Editing articles
Articles are JSON files in `content/articles/`. Open a pull request. Preserve
`publishedAt`; add corrections as `updates[]` entries with timestamps.

## Code changes
`npm test` and `npm run build` must pass. The CI workflow enforces both.

## Editorial standards
See `/info/editorial-policy/` on the live site. Summaries must stay inside what
the cited source states. Label automated drafts and speculation as such.
