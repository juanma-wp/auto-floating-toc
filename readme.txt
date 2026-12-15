=== Juanma Floating TOC ===
Contributors: juanmaguitar
Donate link:
Tags: table of contents, toc, headings, floating, accessibility
Requires at least: 6.3
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.3
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Builds a table of contents from post headings and shows a floating copy while you read.

== Description ==

Juanma Floating TOC looks at the headings in a post (or any public post type you choose) and, when there are enough of them, inserts a table of contents before the first section. As the in-content card scrolls away, a floating copy stays with you: a column beside the text on wide screens, or a compact button in the corner on smaller ones. The current section is highlighted.

The TOC is generated when the content is rendered. Nothing is written back into the post, so you can switch the plugin off without leftover shortcodes or blocks.

It is designed to work with block themes as well as classic themes: it hooks into the Post Content block, uses inherited typography and colors, and does not depend on a particular theme or page builder.

= Features =

* Automatic TOC from h2 (and optionally h3 / h4) headings.
* Existing heading ids are kept; missing ids are added.
* Floating copy with scroll highlighting, keyboard-friendly and respectful of reduced-motion preferences.
* Optional hiding of a hand-written “Table of Contents” heading, a list of in-page links, or a core Table of Contents block.
* Settings for minimum headings, levels, title, post types, and whether to load the default CSS.
* Filters for developers (`aftoc_enabled`, `aftoc_label`, `aftoc_min_sections`, `aftoc_max_level`, `aftoc_entries`, `aftoc_disable_css`, `aftoc_removed_blocks`, `aftoc_float_layout`).

The default title is translatable (“On this page”). For a per-post language that is not the site locale, use the `aftoc_label` filter.

== Installation ==

1. Upload the `juanma-floating-toc` folder to `/wp-content/plugins/`, or install the plugin from the WordPress Plugins screen.
2. Activate Juanma Floating TOC.
3. Optional: go to Settings → Juanma Floating TOC to change heading levels, the title, or the post types.

== Frequently Asked Questions ==

= Does this work with a block theme? =

Yes. The TOC is inserted into the Post Content block on the front end. It does not require the Customizer, widgets, or a classic sidebar.

= Will it change my saved content? =

No. Heading ids and the TOC markup are added when the post is displayed. The post in the database is unchanged.

= How do I change the title on some posts? =

Set a site-wide title under Settings → Juanma Floating TOC, or use the `aftoc_label` filter to return a different string for a given post ID (for example from post meta or a multilingual plugin).

= The colors do not match my theme. =

The stylesheet uses `currentColor` and inherited fonts. You can override the `--aftoc-*` CSS custom properties in your theme, or disable the default CSS in the settings and write your own.

= Can I use this on pages as well as posts? =

Yes. Enable the page post type (or any other public type) in the settings.

= Does this plugin call remote services? =

No.

== Screenshots ==

1. The in-content “On this page” card, built from the post’s headings and placed before the first section.
2. On a wide screen, the floating table of contents sits in a column beside the text and highlights the section you are reading.
3. On a narrow screen, the floating copy collapses to a corner button that opens the list of sections.
4. The settings screen under Settings → Juanma Floating TOC: minimum headings, heading levels, title, floating copy, and post types.

== Changelog ==

= 1.0.3 =
* Rename the plugin to Juanma Floating TOC. The WordPress.org slug, text domain, main file, and release folder are now `juanma-floating-toc`. Developer hooks, the `aftoc_` prefix, CSS classes, and the `aftoc_settings` option are unchanged, so existing settings are kept.

= 1.0.2 =
* Fix: on wide screens the floating list could stay a corner button when a wide title, featured image or code block sat where the side column goes, even after that block had scrolled away. The layout is now checked again while you scroll (and on resize), the floating copy itself is ignored, and the side column starts to the right of the content area and of any wide block on screen. The corner button is still used when there is not enough room beside the content.
* The default stylesheet follows the active block theme’s presets when those CSS variables exist (base and contrast colors, the body font, the small font size, spacing steps 30 and 40, and border-radius presets), and keeps the previous values as fallbacks. The `--aftoc-*` properties remain the override layer, including `--aftoc-float-bg` and `--aftoc-float-fg`.

= 1.0.1 =
* Fix: the floating list now shows as a column beside the text on wide screens in block themes (it was placed off-screen when the content area was wider than the text column). It falls back to the corner button when there is not enough room or another element is in the way.
* The floating panel now inherits the page background and text colour.
* The floating copy is a `nav` landmark and is inserted right after the content area.
* New filter `aftoc_float_layout` (`auto` or `corner`).

= 1.0.0 =
* Initial release.

== Upgrade Notice ==

= 1.0.3 =
Renames the plugin to Juanma Floating TOC. Settings and behavior are unchanged.

= 1.0.2 =
Fixes the floating table of contents showing as a corner button on wide screens when the page has a wide title, featured image or code blocks.

= 1.0.1 =
Fixes the floating table of contents not appearing on wide screens in block themes.

= 1.0.0 =
Initial release.
