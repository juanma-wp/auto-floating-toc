<?php
/**
 * Test-site helpers for the Playwright suite.
 *
 * Loaded only inside the Playground site started by `npm run wp:start`.
 * It is not part of the plugin.
 *
 * @package Auto_Floating_TOC
 */

/**
 * Theme slug requested by a visual test, if it is one of the installed fixtures.
 *
 * @return string
 */
function aftoc_e2e_requested_theme() {
	if ( empty( $_GET['aftoc-theme'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		return '';
	}

	$theme   = sanitize_key( wp_unslash( $_GET['aftoc-theme'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$allowed = array( 'twentytwentyfive', 'twentytwentyfour' );
	if ( ! in_array( $theme, $allowed, true ) ) {
		return '';
	}

	return $theme;
}

/**
 * Serve TT4 or TT5 for this request when a test asks for it.
 *
 * @param mixed $value Option value. False means "not overridden".
 * @return mixed
 */
function aftoc_e2e_pre_option_theme( $value ) {
	$theme = aftoc_e2e_requested_theme();
	if ( '' === $theme ) {
		return $value;
	}
	return $theme;
}
add_filter( 'pre_option_stylesheet', 'aftoc_e2e_pre_option_theme' );
add_filter( 'pre_option_template', 'aftoc_e2e_pre_option_theme' );

/**
 * Same switch for callers that read the stylesheet after the option.
 *
 * @param string $stylesheet Current theme slug.
 * @return string
 */
function aftoc_e2e_stylesheet( $stylesheet ) {
	$theme = aftoc_e2e_requested_theme();
	if ( '' === $theme ) {
		return $stylesheet;
	}
	return $theme;
}
add_filter( 'stylesheet', 'aftoc_e2e_stylesheet' );
add_filter( 'template', 'aftoc_e2e_stylesheet' );

/**
 * Make the title and featured image wide, which is the 1.0.2 regression case.
 *
 * @param string $content Rendered block.
 * @param array  $block   Block data.
 * @return string
 */
function aftoc_e2e_widen_title_and_image( $content, $block ) {
	$name = isset( $block['blockName'] ) ? $block['blockName'] : '';
	if ( 'core/post-title' !== $name && 'core/post-featured-image' !== $name ) {
		return $content;
	}
	if ( false !== strpos( $content, 'alignwide' ) ) {
		return $content;
	}
	$updated = preg_replace( '/class="/', 'class="alignwide ', $content, 1 );
	if ( ! is_string( $updated ) ) {
		return $content;
	}
	return $updated;
}
add_filter( 'render_block', 'aftoc_e2e_widen_title_and_image', 9, 2 );
