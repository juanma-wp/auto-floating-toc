=== Auto Floating TOC ===
Contributors: juanmaguitar
Donate link:
Tags: table of contents, toc, headings, floating, accessibility
Requires at least: 6.3
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Builds a table of contents from post headings and shows a floating copy while you read.

== Description ==

Auto Floating TOC looks at the headings in a post (or any public post type you choose) and, when there are enough of them, inserts a table of contents before the first section. As the in-content card scrolls away, a floating copy stays with you: a column beside the text on wide screens, or a compact button in the corner on smaller ones. The current section is highlighted.

The TOC is generated when the content is rendered. Nothing is written back into the post, so you can switch the plugin off without leftover shortcodes or blocks.

It is designed to work with block themes as well as classic themes: it hooks into the Post Content block, uses inherited typography and colors, and does not depend on a particular theme or page builder.

= Features =

* Automatic TOC from h2 (and optionally h3 / h4) headings.
* Existing heading ids are kept; missing ids are added.
* Floating copy with scroll highlighting, keyboard-friendly and respectful of reduced-motion preferences.
* Optional hiding of a hand-written “Table of Contents” heading, a list of in-page links, or a core Table of Contents block.
* Settings for minimum headings, levels, title, post types, and whether to load the default CSS.
* Filters for developers (`aftoc_enabled`, `aftoc_label`, `aftoc_min_sections`, `aftoc_max_level`, `aftoc_entries`, `aftoc_disable_css`, `aftoc_removed_blocks`).

The default title is translatable (“On this page”). For a per-post language that is not the site locale, use the `aftoc_label` filter.

== Installation ==

1. Upload the `auto-floating-toc` folder to `/wp-content/plugins/`, or install the plugin from the WordPress Plugins screen.
2. Activate Auto Floating TOC.
3. Optional: go to Settings → Auto Floating TOC to change heading levels, the title, or the post types.

== Frequently Asked Questions ==

= Does this work with a block theme? =

Yes. The TOC is inserted into the Post Content block on the front end. It does not require the Customizer, widgets, or a classic sidebar.

= Will it change my saved content? =

No. Heading ids and the TOC markup are added when the post is displayed. The post in the database is unchanged.

= How do I change the title on some posts? =

Set a site-wide title under Settings → Auto Floating TOC, or use the `aftoc_label` filter to return a different string for a given post ID (for example from post meta or a multilingual plugin).

= The colors do not match my theme. =

The stylesheet uses `currentColor` and inherited fonts. You can override the `--aftoc-*` CSS custom properties in your theme, or disable the default CSS in the settings and write your own.

= Can I use this on pages as well as posts? =

Yes. Enable the page post type (or any other public type) in the settings.

= Does this plugin call remote services? =

No.

== Screenshots ==

== Changelog ==

= 1.0.0 =
* Initial release.

== Upgrade Notice ==

= 1.0.0 =
Initial release.
