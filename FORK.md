# Maintenance fork

Upstream: [dsh-market/dsh-market](https://github.com/dsh-market/dsh-market), pinned at `a4b02f65` (`1.86.0`). This fork retains the upstream market behavior and online catalog.

The supported test target is the declared Windows source-Web host DSH `0.2.3-alpha.3`; the package declaration also accepts its previously supported host. This is a test-scope declaration, not a claim that other upstream hosts fail. No older-host or cross-platform compatibility matrix is maintained here.

Git and npm packages include both Host `lib/` and browser `client/client.js`. `prepare` uses these shipped artifacts when all declared Host and Client exports exist; a source checkout missing an exported artifact runs the existing build. `prepack` uses the same artifact check before package preflight. Developers rebuild changed source explicitly with `npm run build`. The upstream catalog remains authoritative. `DSHM_REGISTRY_URL` can select a dedicated test catalog for isolated acceptance; it replaces the upstream catalog and is not set by this fork.

## Unreleased

- `1.86.0-fork.1`: add opt-in organization customization, revalidate the last served catalog after restart, harden requests during startup, restore repository links on recent cards, retain the model session for discovery, and support registries without a `/latest` endpoint. Preserve the fixed Git package artifacts and the tested alpha.3 host.

- `1.85.2-fork.1`: synchronize upstream catalog paging, compatibility-aware updates, organization-policy enforcement, cross-origin catalog redirect protection, and sanitized diagnostics. Preserve shipped artifacts, fork identity, and the declared alpha.3 host.

- `1.80.0-fork.1`: synchronize upstream catalog, update, and in-process reload improvements. Retain the fork's fixed Git preparation path.

- `1.73.23-fork.1`: synchronize the upstream default branch through 1.73.23 and retain the fixed Git preparation path.

- `1.73.22-fork.1`: synchronize the upstream default branch through 1.73.22 and retain the fixed Git preparation path.

- `1.73.17-fork.1`: synchronize the upstream default branch through 1.73.17 while retaining fixed Git artifact preparation and the current declared source-Web host.

- `1.70.2-fork.2`: normalize trailing whitespace in shipped Host JavaScript and declarations after TypeScript emits them; runtime behavior is unchanged.

- `1.70.2-fork.1`: declare the tested DSH host and fork source while retaining the upstream market and theme lifecycle behavior. Commit Host artifacts so fixed Git installs can use the same package outputs as npm.
- 本 fork 只声明当前 Windows 源码 Web 受测环境，保留上游目录和皮肤管理行为；不自动安装或启用其他皮肤。

The current verification target is Core `0253d4c0c893c090a8efbb008c078923de13c12b` / `0.2.3-alpha.3`. This source release does not add the market to an existing environment.

## Validation

The 1.86.0-fork.1 candidate passed Host, Client, and test typechecks, the Host and Client build, restart smoke, and fixed package preflight on Windows with Node 24.22.3. The 24 affected spec files passed with 1,961 tests and three skips. The checks cover startup requests, catalog persistence and revalidation, optional organization policy, plugin discovery, registry fallback, and affected browser components.

The 1.85.2 maintenance candidate passed Host/Client/test typechecks, the Host and Client build, 2,158 targeted tests across 26 files (four existing skips), package preflight, and seven loopback-only checks using its built artifacts. The checks cover catalog redirect headers and cache separation, log redaction, organization allowlists and exact pins, update/recovery paths, and affected browser components. Only synthetic data was used. Formal installation and browser acceptance on the declared alpha.3 host remain separate delivery steps.
