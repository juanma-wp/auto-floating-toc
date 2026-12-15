# Juanma Floating TOC

[![PHP Coding Standards](https://github.com/juanma-wp/juanma-floating-toc/actions/workflows/phpcs.yml/badge.svg)](https://github.com/juanma-wp/juanma-floating-toc/actions/workflows/phpcs.yml)
[![PHPUnit](https://github.com/juanma-wp/juanma-floating-toc/actions/workflows/phpunit.yml/badge.svg)](https://github.com/juanma-wp/juanma-floating-toc/actions/workflows/phpunit.yml)
[![Playwright](https://github.com/juanma-wp/juanma-floating-toc/actions/workflows/playwright.yml/badge.svg)](https://github.com/juanma-wp/juanma-floating-toc/actions/workflows/playwright.yml)
[![Plugin Check](https://github.com/juanma-wp/juanma-floating-toc/actions/workflows/plugin-check.yml/badge.svg)](https://github.com/juanma-wp/juanma-floating-toc/actions/workflows/plugin-check.yml)
[![Quality](https://github.com/juanma-wp/juanma-floating-toc/actions/workflows/quality.yml/badge.svg)](https://github.com/juanma-wp/juanma-floating-toc/actions/workflows/quality.yml)
[![GitHub release](https://img.shields.io/github/v/release/juanma-wp/juanma-floating-toc)](https://github.com/juanma-wp/juanma-floating-toc/releases/latest)
[![License: GPL-2.0-or-later](https://img.shields.io/badge/License-GPL--2.0--or--later-blue)](https://github.com/juanma-wp/juanma-floating-toc/blob/main/LICENSE)
[![Requires WordPress 6.3](https://img.shields.io/badge/WordPress-6.3%2B-21759b)](https://wordpress.org/)
[![Tested up to WordPress 7.2](https://img.shields.io/badge/tested%20up%20to-WordPress%207.2-21759b)](https://wordpress.org/)
[![Requires PHP 7.4](https://img.shields.io/badge/PHP-7.4%2B-777bb4)](https://www.php.net/)
[![Try it in Playground](https://img.shields.io/badge/Try%20it%20in%20Playground-3858e9?logo=wordpress&logoColor=white)](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/juanma-wp/juanma-floating-toc/main/.wordpress-org/blueprints/blueprint.json)
[![Landing page](https://img.shields.io/badge/Landing-auto--floating--toc.juanma.codes-111111)](https://auto-floating-toc.juanma.codes/)

<!--
Enable these once Juanma Floating TOC is approved on WordPress.org (slug juanma-floating-toc):

<a href="https://wordpress.org/plugins/juanma-floating-toc/"><img alt="WordPress plugin version" src="https://img.shields.io/wordpress/plugin/v/juanma-floating-toc"></a>
<a href="https://wordpress.org/plugins/juanma-floating-toc/"><img alt="Active installs" src="https://img.shields.io/wordpress/plugin/installs/juanma-floating-toc"></a>
<a href="https://wordpress.org/plugins/juanma-floating-toc/"><img alt="WordPress.org rating" src="https://img.shields.io/wordpress/plugin/rating/juanma-floating-toc"></a>
-->

![Document icon with a yellow table-of-contents card, beside the prompt “~/ Juanma Floating TOC” and the line “a floating table of contents that follows you”.](.github/brand/readme-header-1280x320.png)

A WordPress plugin that builds a table of contents from post headings and shows a floating copy while you read.

When a post (or any public post type you enable) has enough headings, the plugin inserts a TOC before the first section. As the in-content card scrolls away, a floating copy stays with you: a column beside the text on wide screens, or a compact button in the corner on smaller ones. The current section is highlighted.

The TOC is generated when the content is rendered. Nothing is written back into the post, so you can switch the plugin off without leftover shortcodes or blocks.

It is designed to work with block themes as well as classic themes: it hooks into the Post Content block, uses inherited typography and colors, and does not depend on a particular theme or page builder.

**Requires:** WordPress 6.3 or later, PHP 7.4 or later  
**License:** [GPLv2 or later](LICENSE)

## Features

- Automatic TOC from `h2` headings, and optionally `h3` / `h4`.
- Existing heading IDs are kept; missing IDs are added at render time.
- Floating copy with scroll highlighting, keyboard-friendly controls, and respect for `prefers-reduced-motion`.
- Optional hiding of a hand-written “Table of Contents” heading, a list of in-page links, or a core Table of Contents block.
- Settings for minimum headings, levels, title, post types, the floating copy, and whether to load the default CSS.
- Developer filters for per-post control and theming.
- No remote services: the plugin does not call out to third-party APIs.

The default title is translatable (“On this page”). For a per-post language that is not the site locale, use the `aftoc_label` filter.

## Installation

1. Upload the `juanma-floating-toc` folder to `/wp-content/plugins/`, or install the plugin from the WordPress Plugins screen once it is in the directory.
2. Activate **Juanma Floating TOC**.
3. Optional: go to **Settings → Juanma Floating TOC** to change heading levels, the title, or the post types.

The table of contents appears automatically on the front end when a matching post has enough headings. You do not need to add a shortcode or a block.

## Live demo

Try Juanma Floating TOC in [WordPress Playground](https://playground.wordpress.net/) (no install required). These links load a blueprint from this repository, so they work once the repository is public at `https://github.com/juanma-wp/juanma-floating-toc`.

- [Open in Playground with Twenty Twenty-Five](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/juanma-wp/juanma-floating-toc/main/playground/blueprint-tt5.json)
- [Open in Playground with Twenty Twenty-Four](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/juanma-wp/juanma-floating-toc/main/playground/blueprint-tt4.json)

There is no Twenty Twenty-Six theme in the [WordPress.org theme directory](https://wordpress.org/themes/twentytwentysix/) (that URL returns 404). WordPress skipped a 2026 default theme, and the next official default (Ipsum) is not in the directory yet, so the second demo uses [Twenty Twenty-Four](https://wordpress.org/themes/twentytwentyfour/), the previous official default theme and the closest official alternative that is still listed.

Each public demo installs the plugin from the `main` branch of this repository, activates the theme, logs you in (the settings screen is at **Settings → Juanma Floating TOC**), and opens a long sample post so you can see the in-content TOC and the floating copy.

For local work, mount your working copy instead of installing from GitHub:

```bash
npx @wp-playground/cli@latest server --auto-mount --blueprint=playground/blueprint-local.json
```

You can also mount the folder explicitly:

```bash
npx @wp-playground/cli@latest server --mount=.:/wordpress/wp-content/plugins/juanma-floating-toc --blueprint=playground/blueprint-local.json
```

`.wordpress-org/blueprints/blueprint.json` is a starting point for the WordPress.org plugin directory live preview. The directory already installs the plugin under review, so that blueprint only sets the theme, demo content, login, and landing page. These Playground files are listed in `.distignore` so they stay out of the plugin release zip.


## Settings

All options live under **Settings → Juanma Floating TOC**. They are stored in the `aftoc_settings` option and are removed on uninstall.

| Setting | Default | Description |
| --- | --- | --- |
| Minimum headings | `3` | The TOC is inserted only when the content has at least this many top-level `h2` headings (1–20). |
| Heading levels | `h2` and `h3` | Include `h2` only, `h2` and `h3`, or `h2`, `h3` and `h4`. |
| Default title | empty | Leave empty to use the translated default (“On this page”). |
| Floating copy | on | Show a floating copy of the TOC once the in-content card has scrolled away. |
| Hide hand-written TOCs | on | Hide a “Table of Contents” heading, lists of in-page links, or a core Table of Contents block when the automatic TOC is shown. |
| Post types | `post` | Public post types on which the TOC may appear (pages and custom types can be enabled). |
| Disable default CSS | off | Do not load the plugin stylesheet. Use this if the theme provides its own styles. |

The default stylesheet uses the active block theme’s `theme.json` variables when they exist, and `currentColor`, `inherit`, or the previous sizes when they do not. You can override these CSS custom properties in your theme, or disable the default CSS and write your own:

- `--aftoc-border`, `--aftoc-accent`, `--aftoc-muted` (default to `currentColor`, which tracks contrast and any `--aftoc-float-fg`)
- `--aftoc-bg` (a light mix of `currentColor` and `--wp--preset--color--base`)
- `--aftoc-radius` (radius presets `small`, `10`, `20`, else `0.35rem`)
- `--aftoc-font-family` (preset `body`, then `system-font`, then `manrope`, else `inherit`)
- `--aftoc-font-size` (preset `small`, else the previous size; inherits, so it is not set on the element)
- `--aftoc-pad` and `--aftoc-gap` (spacing presets `30` and `40`)
- `--aftoc-shadow` (soft shadow; set it to `var(--wp--preset--shadow--natural)` to use the core shadow preset)
- `--aftoc-float-bg` and `--aftoc-float-fg` (not set by the stylesheet, so a companion plugin can keep setting them; otherwise the theme `--base` / `--contrast` colors, then the page)

The in-content card is capped at `--wp--style--global--content-size`. The floating column is positioned in script beside the text, not from `--wp--style--global--wide-size`, because a wide-size cap collapses the column on viewports only a little wider than that measure.

## Filters

Developers can hook these filters to change behaviour without forking the plugin.

### `aftoc_enabled`

Whether Juanma Floating TOC runs on the current request.

```php
add_filter( 'aftoc_enabled', function ( $enabled ) {
    if ( is_page( 'no-toc' ) ) {
        return false;
    }
    return $enabled;
} );
```

### `aftoc_label`

The TOC title. Receives the current title and the post ID. Useful for a per-post language (custom meta, Polylang, or WPML).

```php
add_filter( 'aftoc_label', function ( $label, $post_id ) {
    $custom = get_post_meta( $post_id, 'toc_title', true );
    return $custom ? $custom : $label;
}, 10, 2 );
```

### `aftoc_min_sections`

Minimum number of `h2` headings required to show a TOC (integer).

### `aftoc_max_level`

Deepest heading level included in the TOC (`2`–`4`).

### `aftoc_entries`

The list of TOC entries before markup is built. Each entry is an array with `id`, `level`, and `text`. The second argument is the post ID.

```php
add_filter( 'aftoc_entries', function ( $entries, $post_id ) {
    return $entries;
}, 10, 2 );
```

### `aftoc_disable_css`

Whether to skip enqueueing the default stylesheet (boolean). This also respects the “Disable default CSS” setting.

### `aftoc_float_layout`

Layout of the floating copy: `auto` (default) shows a column beside the text when there is room and nothing is in the way, otherwise a corner button; `corner` always uses the corner button.

```php
add_filter( 'aftoc_float_layout', fn() => 'corner' );
```

### `aftoc_removed_blocks`

Block names that should be dropped when a hand-written TOC is hidden (array of block names, for example `core/table-of-contents`).

## Development

This repository is the source of the plugin. The plugin root is the repository root (`juanma-floating-toc.php`, `includes/`, `assets/`, `languages/`).

Requirements for contributing code:

- PHP 7.4 or later
- WordPress 6.3 or later (a local site, [wp-env](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-env/), or similar)

PHP coding style follows the [WordPress Coding Standards](https://developer.wordpress.org/coding-standards/wordpress-coding-standards/). GitHub Actions runs PHPCS, PHPUnit, and Playwright on pushes and pull requests to `main`. See [Testing](#testing).

To run PHPCS locally:

```bash
composer global config allow-plugins.dealerdirect/phpcodesniffer-composer-installer true
composer global require --dev "wp-coding-standards/wpcs:^3.1" "dealerdirect/phpcodesniffer-composer-installer:^1.0"
$(composer global config home --quiet)/vendor/bin/phpcs --standard=WordPress --extensions=php --ignore=vendor,node_modules .
```

`.distignore` lists files that should be left out of a release zip (Git metadata, GitHub Actions, Playground blueprints, WordPress.org preview assets, and other development files). The plugin’s WordPress.org readme is `readme.txt`. See [Live demo](#live-demo) for Playground commands.

## Testing

PHPUnit covers heading parsing, anchor ids, TOC insertion, and settings sanitization. It uses the WordPress test library. The database user below is the one `composer install-tests` expects (user `wp`, password `wp`, host `127.0.0.1`).

```bash
composer install
composer install-tests
composer test
```

To match the versions in `readme.txt`, install the suite for WordPress 6.3 (Requires at least, with PHP 7.4) or 7.1 (Tested up to). If that database already exists, the installer asks before replacing it:

```bash
yes | WP_INSTALL_TESTS_SKIP_UPDATE_CHECK=true bash bin/install-wp-tests.sh wordpress_test wp wp 127.0.0.1 6.3
yes | WP_INSTALL_TESTS_SKIP_UPDATE_CHECK=true bash bin/install-wp-tests.sh wordpress_test wp wp 127.0.0.1 7.1
composer test
```

GitHub Actions runs those two combinations: PHP 7.4 with WordPress 6.3, and PHP 8.3 with WordPress 7.1.

Playwright drives a real WordPress site with the plugin active. `npm run test:e2e` boots it through the Playground CLI (no Docker), installs Twenty Twenty-Five and Twenty Twenty-Four, and checks the side column, the wide-block layout, the mobile panel, the active heading, anchor jumps, and screenshots of the in-content TOC, the column, and the open panel on both themes.

```bash
npm ci
npx playwright install --with-deps chromium
npm run test:e2e
```

`npm run wp:start` serves that site at <http://127.0.0.1:9400/toc-basics/> if you want to look at it yourself. PHPCS is unchanged and still runs on its own workflow. Tests, Composer files, npm files, and Playwright config are listed in `.distignore`, so they stay out of the release zip.

## Contributing

Issues and pull requests are welcome.

1. Fork the repository and create a feature branch from `main`.
2. Keep changes focused on one concern when you can.
3. Follow the WordPress Coding Standards and make sure PHPCS passes.
4. Open a pull request that explains the problem and the approach.

Please do not include machine-generated vendor or `node_modules` directories in a pull request.

## License

Juanma Floating TOC is free software, released under the [GNU General Public License, version 2 or later](LICENSE). See `LICENSE` and `license.txt` for the full text.
