# Maintenance fork

The fork follows [dsh-market/dsh-market](https://github.com/dsh-market/dsh-market) at `a5195371` (`1.89.4`) and uses its online catalog.

The verification target is Windows source Web with DSH `0.4.1-alpha.1`. The Web test runs the packed plugin in an isolated profile using the source CLI. The package peer range retains DSH `0.4.0-alpha.2` and the other previously declared versions.

Git and npm packages include both Host `lib/` and browser `client/client.js`. `prepare` uses these shipped artifacts when all declared Host and Client exports exist; a source checkout missing an exported artifact runs the existing build. `prepack` uses the same artifact check before package preflight. Developers rebuild changed source explicitly with `npm run build`. The upstream catalog remains authoritative. `DSHM_REGISTRY_URL` can select a dedicated test catalog for isolated acceptance; it replaces the upstream catalog and is not set by this fork.

## Unreleased

- Market 1.89.4-fork.1 protects saved preferences and presets when files cannot be read. Retrying a restore keeps plugins installed since the backup. If an update loses its reply, the batch waits for the host to finish before continuing. The market uses the running version of bundled plugins, labels dsh-free-search extensions, and restores spacing inside install cards.

- Market 1.89.3-fork.1 recognizes the SDK preset, minimal SDK and CUA MCP templates as built-in bundles when reading profiles and checking load order. It updates the HuaLongAI artwork for light and dark themes.

- Market 1.89.2-fork.1 restores plugin switches from presets, checks load order before applying them, and pauses batch updates when a required plugin is missing. GitHub updates show the target version and use its commit for release notes. Favorites show local compatibility separately, and wide dialogs use their intended width.

- Market 1.89.1-fork.2 adds DSH Settings 0.4.1-alpha.1, Cordis 4.3.1-alpha.1 and Schemastery 3.21.1-alpha.1 to the existing peer ranges.

- Market 1.89.1-fork.1 targets DSH 0.4.0-rc.1 on Windows source Web. Updates report other missing plugins before changing the profile. If several catalog hosts fail to resolve, the catalog suggests checking DNS.

- Market 1.89.0-fork.1 saves presets from the presets panel, loads npm catalog archives from registries mounted under a path, and synchronizes installed groups and uninstall logs across a live reload. The fork uses the built-in sponsor list by default.

- Market 1.89.0-beta.1-fork.2 opens catalog entries from other plugins and uses the same navigation for `/find-plugin` cards. The Market plugin removes its navigation listeners when the client unloads it.

- Market 1.89.0-beta.1-fork.1 shows categories from the selected catalog source, preserves download error codes, and completes post-uninstall cleanup after the Host context closes. The market uses the built-in sponsor list by default. Set `DSH_MARKET_SPONSORS=1` in the Host environment to opt into signed sponsor refreshes, subject to the catalog and organization policy. The fork's site remains ad-free.

- Market 1.88.11-fork.1 keeps Tasks readable with transparent themes and tells desktop users when a cancelled operation is still cleaning up. It also updates the HuaLongAI artwork.

- Market 1.88.10-fork.1 keeps the Tasks popover above catalog cards and recognizes GitHub installs when pnpm rewrites the source for an existing package. It declares the upstream DSH engine range and keeps the fork's package peer ranges.

- Market 1.88.9-fork.1 keeps pnpm's named Windows installation errors, enables switching subagent provider bundles, hides install instructions in installed plugin details, and updates the catalog website guide navigation.

- Market 1.88.8-fork.3 accepts Cordis 4.2.2-alpha.3 and Schemastery 3.20.2-alpha.3 on the same Windows source Web target.

- Market 1.88.8-fork.1 loads more cards as you scroll without moving earlier cards. The image viewer preloads adjacent screenshots and lets you retry a failed download. Animations respect reduced motion.

- Market 1.88.7-fork.2 creates, renames, moves, and deletes groups locally, even when the catalog is unavailable. Membership changes and group switches still check theme restrictions.

- Market 1.88.7-fork.1 lets you check installed plugins against a DSH version before upgrading. It shows which plugins need updates and when held releases become available. The market reuses unchanged notification data and ignores configuration lookups in comments.

- Market 1.88.6-fork.1 adds Russian UI, optional version or npm-tag installs, reorderable installed groups, complete release-note links, and retry-safe Windows profile writes. It also keeps the market usable with mode-only theme bridges.

- Market 1.88.3-fork.3 keeps the original Git source when repairing interrupted updates. Select a category on a plugin card to filter the catalog.

- Market 1.88.3-fork.2 keeps community plugins visible when their names resemble built-in desktop plugins.

- The 1.88.3-fork.1 update checks host requirements for installed versions, respects hidden plugins in AI search, and preserves local build permissions when restoring backups.

- `1.87.1-fork.3` resets AI search when cleared, revalidates cached catalogs, reports detailed update failures and filters temporary backup files. The maintenance fork keeps the site ad-free.

- `1.87.1-fork.2` adds category grouping for installed plugins, checks protected entry IDs and allows removal of missing declarations. Activation status now follows the current loader tree.

- `1.87.1-fork.1` adopts native DSH Action Cards, local folder backups and release-age diagnostics. Windows source Web retains the existing organization settings and shipped Git package artifacts.

- `1.86.1-fork.2` admits `@deepseek-ai/dsh-settings` at DSH `0.2.3-alpha.4`, whose settings forms read the market's plugin configuration schema.

- `1.86.0-fork.1`: add opt-in organization customization, revalidate the last served catalog after restart, harden requests during startup, restore repository links on recent cards, retain the model session for discovery, and support registries without a `/latest` endpoint. Preserve the fixed Git package artifacts and the tested alpha.3 host.

- `1.85.2-fork.1`: synchronize upstream catalog paging, compatibility-aware updates, organization-policy enforcement, cross-origin catalog redirect protection, and sanitized diagnostics. Preserve shipped artifacts, fork identity, and the declared alpha.3 host.

- `1.80.0-fork.1`: synchronize upstream catalog, update, and in-process reload improvements. Retain the fork's fixed Git preparation path.

- `1.73.23-fork.1`: synchronize the upstream default branch through 1.73.23 and retain the fixed Git preparation path.

- `1.73.22-fork.1`: synchronize the upstream default branch through 1.73.22 and retain the fixed Git preparation path.

- `1.73.17-fork.1`: synchronize the upstream default branch through 1.73.17 while retaining fixed Git artifact preparation and the current declared source-Web host.

- `1.70.2-fork.2`: normalize trailing whitespace in shipped Host JavaScript and declarations after TypeScript emits them; runtime behavior is unchanged.

- `1.70.2-fork.1`: declare the tested DSH host and fork source while retaining the upstream market and theme lifecycle behavior. Commit Host artifacts so fixed Git installs can use the same package outputs as npm.
- 本 fork 只声明当前 Windows 源码 Web 受测环境，保留上游目录和皮肤管理行为；不自动安装或启用其他皮肤。

The `1.86.0-fork.1` verification target was Core `0253d4c0c893c090a8efbb008c078923de13c12b` / `0.2.3-alpha.3`.

## Validation

The 1.86.0-fork.1 candidate passed Host, Client, and test typechecks, the Host and Client build, restart smoke, and fixed package preflight on Windows with Node 24.22.3. The 24 affected spec files passed with 1,961 tests and three skips. The checks cover startup requests, catalog persistence and revalidation, optional organization policy, plugin discovery, registry fallback, and affected browser components.

The 1.85.2 maintenance candidate passed Host/Client/test typechecks, the Host and Client build, 2,158 targeted tests across 26 files (four existing skips), package preflight, and seven loopback-only checks using its built artifacts. The checks cover catalog redirect headers and cache separation, log redaction, organization allowlists and exact pins, update/recovery paths, and affected browser components. Only synthetic data was used. Formal installation and browser acceptance on the declared alpha.3 host remain separate delivery steps.
