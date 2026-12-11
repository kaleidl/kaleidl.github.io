# Security policy

## Supported versions

| Version | Supported |
| --- | --- |
| `main` — the deployed site | yes |
| anything older | no |

## Reporting a vulnerability

This repository has no reporting form of its own yet. Report privately
through GitHub private vulnerability reporting on the fleet's core
repository: open a security advisory at
https://github.com/kaleidl/kaleidl-rs/security/advisories/new and name
this repository in the title. Please do not open a public issue.

## Scope

This is a static site: the build reads local files and emits HTML, and no
server-side input exists to attack. The playground runs the vendored
TypeScript engine in the visitor's browser, over the profile text the
visitor types.

In scope: anything in this repository's build, content or islands that
executes in a visitor's browser beyond the playground's own evaluation —
an injected script in a page, or a build step reading outside the
repository. An engine parsing flaw belongs to the repository it is
vendored from, [kaleidl-ts](https://github.com/kaleidl/kaleidl-ts).
