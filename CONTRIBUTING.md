# Contributing to FLUTTER ARENA

1. Run `make bootstrap` (or `bash scripts/bootstrap.sh`) to generate local secrets in `.env`.
2. Never commit `.env` or real credentials.
3. Run `make test-all` (`node scripts/test-all.mjs`) before opening a PR.
4. Update `/packages/contracts/openapi.yaml` and run `node scripts/generate-contracts.mjs` whenever API payloads change.
