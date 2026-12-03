# Schemas

The Zod schemas that CI enforces live in `src/lib/schema.ts`. `npm run validate:data` parses every file in `data/global/` and checks that ids point at rows that exist.

`schemaVersion` is `1`. A file with a different schema version fails validation instead of loading in the UI.
