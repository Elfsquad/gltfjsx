# Changelog

## [7.0.3](https://github.com/Elfsquad/gltfjsx/compare/v7.0.2...v7.0.3) (2026-12-08)


### Bug Fixes

* **EL-4799:** print glTF names into model.jsx as literals, never as code ([#24](https://github.com/Elfsquad/gltfjsx/issues/24)) ([ed1fcb6](https://github.com/Elfsquad/gltfjsx/commit/ed1fcb6eac94727899801417a2aa1b0d34c7848e))

## [7.0.2](https://github.com/Elfsquad/gltfjsx/compare/v7.0.1...v7.0.2) (2026-11-05)


### Bug Fixes

* **parser:** print scales to 6 significant digits, not precision decimals ([#21](https://github.com/Elfsquad/gltfjsx/issues/21)) ([000e775](https://github.com/Elfsquad/gltfjsx/commit/000e7755cff3a06e73cc8b34013b73a69d7dd9fc))

## [7.0.1](https://github.com/Elfsquad/gltfjsx/compare/v7.0.0...v7.0.1) (2026-10-29)


### Bug Fixes

* **parser:** normalise node quaternions before printing rotations ([#19](https://github.com/Elfsquad/gltfjsx/issues/19)) ([388c699](https://github.com/Elfsquad/gltfjsx/commit/388c69960de73d5aa830dc1e5d05bd0863df00f5))

## [7.0.0](https://github.com/Elfsquad/gltfjsx/compare/v6.6.2...v7.0.0) (2026-10-28)


### ⚠ BREAKING CHANGES

* the package is ESM-only and ships only dist/; src/ and cli.js are no longer published, and parse() is an async function.

### Code Refactoring

* release the TypeScript migration as a major version ([#17](https://github.com/Elfsquad/gltfjsx/issues/17)) ([fc74d9f](https://github.com/Elfsquad/gltfjsx/commit/fc74d9f115c26cb2b42f34adb484bb5512da732a))

## [6.6.2](https://github.com/Elfsquad/gltfjsx/compare/v6.6.1...v6.6.2) (2026-10-27)


### Bug Fixes

* **deps:** upgrade [@gltf-transform](https://github.com/gltf-transform) to 4.5.1 and drop yarn resolutions ([#14](https://github.com/Elfsquad/gltfjsx/issues/14)) ([deca890](https://github.com/Elfsquad/gltfjsx/commit/deca890d992f4a80f3f250aca0ab9f5c61204f73))

## [6.6.1](https://github.com/Elfsquad/gltfjsx/compare/v6.6.0...v6.6.1) (2026-10-27)


### Bug Fixes

* **deps:** resolve all audit findings and gate CI on yarn npm audit ([#10](https://github.com/Elfsquad/gltfjsx/issues/10)) ([59d23a7](https://github.com/Elfsquad/gltfjsx/commit/59d23a7eafe30fdf7f0cb54d1045ba499ea4895c))

## [6.6.0](https://github.com/Elfsquad/gltfjsx/compare/v6.5.2...v6.6.0) (2026-10-27)


### Features

* Publish as @elfsquad/gltfjsx on GitHub Packages ([a2a4a15](https://github.com/Elfsquad/gltfjsx/commit/a2a4a159e94acbc601c7f71a65621dff55391aa6))
