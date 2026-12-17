---
"@readme/openapi-parser": patch
---

Fix bundling for browsers with esbuild and webpack, which failed with errors such as `Could not resolve "http"`. The Node modules that are only used to read files and URLs in Node are now excluded through the `browser` field.
