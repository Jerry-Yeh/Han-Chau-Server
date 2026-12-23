## Branch workflow

GitHub Flow, no `develop` branch. Never commit to `main` directly: branch off `main` per issue (e.g. `feat/2-workout-plan-crud`), then open a PR into `main`. CI (`.github/workflows/ci.yml`) must pass before merging.

## Local development

`npm run dev` and the `db:*` scripts use a local database, `han_chau_dev`: see `docs/local-development.md`. Never run them from a laptop against the production Supabase database: production migrations run only as part of deploying, through `npm run db:migrate:deploy`.

## Testing

`npm test` needs a local test database: see `docs/testing.md`. `npm run typecheck` covers `src/` and `test/`.

## Agent skills

This backend serves the Han-Chau frontend. Planning docs and issues for both repos live in the frontend repo.

### Issue tracker

Issues and specs live in GitHub Issues on the frontend repo (Jerry-Yeh/Han-Chau), via the `gh` CLI. Always pass `-R Jerry-Yeh/Han-Chau`. Reference issues from this repo's PRs and commits in full form, e.g. `Closes Jerry-Yeh/Han-Chau#2`. See `../Han-Chau/docs/agents/issue-tracker.md`.

### Triage labels

Default five canonical labels (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `../Han-Chau/docs/agents/triage-labels.md`.

### Domain docs

Single-context, kept in the frontend repo: `../Han-Chau/GLOSSARY.md` and `../Han-Chau/docs/adr/`. See `../Han-Chau/docs/agents/domain.md`.
