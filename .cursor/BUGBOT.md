# Review rules

Auto Floating TOC is a small WordPress plugin. The PHP entry point is `auto-floating-toc.php`. Behavior lives in `includes/class-aftoc-*.php`. The front end is authored in `src/` and built with `@wordpress/scripts` into the committed `assets/js/toc.js` bundle and `assets/js/toc.asset.php`. Styles stay in `assets/css/toc.css`. A git checkout and the release zip must work without a build step. The table of contents is generated when the post is rendered. It must not be written back into the saved post.

Flag the items below as blocking unless the pull request explains the exception.

## Escaping, sanitizing, nonces

- Flag PHP that prints a variable, option, request value, or translated string without `esc_html()`, `esc_attr()`, `esc_url()`, or `wp_kses()`. The settings screen in `includes/class-aftoc-settings.php` escapes every field.
- Flag a new setting that is not added to `AFTOC_Settings::defaults()` and sanitized in `AFTOC_Settings::sanitize()`. Integers are clamped. `max_level` is only 2, 3, or 4. Post types must be public and not `attachment`. Checkboxes are off when the key is missing.
- Flag an admin action, form, or AJAX handler that does not check a nonce and `current_user_can( 'manage_options' )`. `settings_fields()` covers the existing settings form.

## Names and translations

- Flag a new PHP function, class, constant, hook, script handle, or option that does not start with `aftoc_` or `AFTOC_`. Existing hooks are `aftoc_enabled`, `aftoc_label`, `aftoc_min_sections`, `aftoc_max_level`, `aftoc_entries`, `aftoc_disable_css`, `aftoc_removed_blocks`, and `aftoc_float_layout`.
- Flag a translation function that omits the `auto-floating-toc` text domain, or uses a different one. New user-facing strings belong in `languages/auto-floating-toc.pot`.

## Runtime versions

`readme.txt` and the plugin header require WordPress 6.3 and PHP 7.4, and are tested up to WordPress 7.1. Flag PHP 8-only syntax (union types, named arguments, enums, `match`, `readonly`, constructor property promotion, the nullsafe operator). `str_contains()`, `str_starts_with()`, and `str_ends_with()` are allowed: WordPress polyfills them before plugins load. Flag WordPress APIs added after 6.3 unless the call is guarded.

## JavaScript and performance

- Flag jQuery, `$`, or a `jquery` script dependency. The bundle is a vanilla IIFE. It is enqueued with the dependency list in `assets/js/toc.asset.php`, which stays empty unless the source imports a WordPress package.
- Flag a new `scroll` or `resize` listener that reads layout (`getBoundingClientRect`, `getComputedStyle`, `offsetWidth`) or writes it without the existing `requestAnimationFrame` gate (`ticking` / `onScroll` in `src/toc.ts`). Do not add a second unthrottled scroll handler.
- Flag layout reads and writes interleaved inside a new loop. `placeFloat()` in `src/layout-dom.ts` is the one batched pass.

## Accessibility

The floating control is a `nav` with `aria-label`, a toggle button with `aria-expanded` and `aria-controls="aftoc-panel"`, and `aria-current="location"` on the active link. Escape closes the panel and returns focus to the toggle. A click outside closes it. Section numbers use `aria-hidden="true"`. Flag a change that drops any of that, replaces the button or links with a clickable `div`, or traps keyboard focus.

## Tests and changelog

- Flag a bug fix that does not add or update a test. PHP behavior belongs in `tests/phpunit`. Front-end behavior (column vs corner button, scroll highlight, anchors, wide blocks) belongs in `tests/e2e`.
- Flag a change under `*.php`, `assets/`, or `languages/` that does not edit the `== Changelog ==` section of `readme.txt`, unless the pull request description contains `no-changelog`.
- Do not flag a missing changelog for workflow, test-only tooling, or docs changes that do not touch those paths.

## Do not flag

- Formatting that PHPCS already covers.
- `vendor/`, `node_modules/`, and generated Playwright snapshots, except when a snapshot changes without a matching front-end change.
