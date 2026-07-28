# Changelog

All notable changes to this project are documented here. The project follows
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Security

- Raise minimum direct dependency versions and refresh the Python lockfile to
  clear the vulnerability alerts exposed when Dependabot was enabled.

### Maintenance

- Group routine Dependabot updates by ecosystem and keep automatic updates to
  minor/patch releases; major frontend upgrades require coordinated migrations.

## [0.4.1] - 2026-07-28

### Fixed

- Parse current Perplexity SSE responses that expose answers and citations in
  `blocks`, while retaining compatibility with the legacy `text`/`FINAL` shape.
- Reject structurally successful responses that contain no usable answer and
  preserve diagnostic payload information for future upstream format changes.
- Preserve the last parsed SSE message when a proxy closes a completed stream
  without forwarding `end_of_stream`.

### Security

- Upgrade the frontend build and lint dependency graph to resolve all known
  npm audit findings.
- Add weekly Dependabot checks and make `npm audit --audit-level=high` a CI gate.

### Maintenance

- Migrate frontend linting to ESLint 10 flat configuration.
- Add focused admin API-client regression tests and enforce them in CI.
- Add issue templates, community standards, portable documentation links, CI
  and release badges, and explicit versioning guidance.

### Upgrade notes

- There are no MCP tool-schema or runtime configuration breaking changes.
- Frontend contributors need a Node.js version supported by ESLint 10; CI uses
  Node.js 24.

## [0.4.0] - 2026-04-19

### Added

- Initial public release of the hardened MCP server with multi-account pooling,
  attachments, structured output, MCP prompts/resources, an admin dashboard,
  and stdio integration coverage.

[Unreleased]: https://github.com/minanagehsalalma/proper-perplexity-mcp/compare/v0.4.1...HEAD
[0.4.1]: https://github.com/minanagehsalalma/proper-perplexity-mcp/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/minanagehsalalma/proper-perplexity-mcp/releases/tag/v0.4.0
