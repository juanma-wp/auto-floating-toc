<?php
/**
 * Seed the Playground site used by the Playwright suite.
 *
 * @package Auto_Floating_TOC
 */

if ( ! defined( 'ABSPATH' ) ) {
	require '/wordpress/wp-load.php';
}

require_once ABSPATH . 'wp-admin/includes/plugin.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

$aftoc_e2e_plugin = 'juanma-floating-toc/juanma-floating-toc.php';
if ( ! is_plugin_active( $aftoc_e2e_plugin ) ) {
	$aftoc_e2e_activated = activate_plugin( $aftoc_e2e_plugin );
	if ( is_wp_error( $aftoc_e2e_activated ) ) {
		fwrite( STDERR, $aftoc_e2e_activated->get_error_message() . PHP_EOL ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite
		exit( 1 );
	}
}

$aftoc_e2e_mu_source = WP_PLUGIN_DIR . '/juanma-floating-toc/tests/e2e/mu-plugins/aftoc-e2e.php';
if ( ! is_dir( WPMU_PLUGIN_DIR ) ) {
	wp_mkdir_p( WPMU_PLUGIN_DIR );
}
if ( ! copy( $aftoc_e2e_mu_source, WPMU_PLUGIN_DIR . '/aftoc-e2e.php' ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_copy
	fwrite( STDERR, "Could not install the e2e mu-plugin.\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite
	exit( 1 );
}

update_option( 'permalink_structure', '/%postname%/' );
flush_rewrite_rules( false );

$aftoc_e2e_hello = get_page_by_path( 'hello-world', OBJECT, 'post' );
if ( $aftoc_e2e_hello ) {
	wp_delete_post( $aftoc_e2e_hello->ID, true );
}

/**
 * A solid PNG, so the wide image has a real box even before theme CSS stretches it.
 *
 * @return string
 */
function aftoc_e2e_png_binary() {
	if ( function_exists( 'imagecreatetruecolor' ) ) {
		$image = imagecreatetruecolor( 1400, 480 );
		$color = imagecolorallocate( $image, 70, 90, 150 );
		imagefilledrectangle( $image, 0, 0, 1399, 479, $color );
		ob_start();
		imagepng( $image );
		$binary = ob_get_clean();
		imagedestroy( $image );
		if ( is_string( $binary ) && '' !== $binary ) {
			return $binary;
		}
	}

	$fallback = base64_decode( 'iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC' ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode
	return is_string( $fallback ) ? $fallback : '';
}

$aftoc_e2e_upload = wp_upload_bits( 'aftoc-wide.png', null, aftoc_e2e_png_binary() );
if ( ! empty( $aftoc_e2e_upload['error'] ) ) {
	fwrite( STDERR, $aftoc_e2e_upload['error'] . PHP_EOL ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite
	exit( 1 );
}

$aftoc_e2e_attachment = wp_insert_attachment(
	array(
		'post_mime_type' => 'image/png',
		'post_title'     => 'Wide fixture',
		'post_status'    => 'inherit',
	),
	$aftoc_e2e_upload['file']
);
if ( is_wp_error( $aftoc_e2e_attachment ) || ! $aftoc_e2e_attachment ) {
	fwrite( STDERR, "Could not create the fixture image.\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite
	exit( 1 );
}
wp_update_attachment_metadata(
	$aftoc_e2e_attachment,
	wp_generate_attachment_metadata( $aftoc_e2e_attachment, $aftoc_e2e_upload['file'] )
);
$aftoc_e2e_image_url = wp_get_attachment_url( $aftoc_e2e_attachment );

/**
 * One block paragraph, repeated so each section is tall enough to scroll.
 *
 * @return string
 */
function aftoc_e2e_paragraph() {
	$text = str_repeat( 'Readers can jump to the part they care about, and the floating list stays beside the text once this card has scrolled away. ', 14 );
	return "<!-- wp:paragraph -->\n<p>{$text}</p>\n<!-- /wp:paragraph -->";
}

/**
 * A heading block with a stable id.
 *
 * @param string $id    Anchor id.
 * @param string $label Visible heading.
 * @param int    $level Heading level.
 * @return string
 */
function aftoc_e2e_heading( $id, $label, $level = 2 ) {
	$tag   = 'h' . (int) $level;
	$attrs = 2 === (int) $level ? '' : ' {"level":' . (int) $level . '}';
	return '<!-- wp:heading' . $attrs . " -->\n"
		. '<' . $tag . ' class="wp-block-heading" id="' . esc_attr( $id ) . '">' . esc_html( $label ) . '</' . $tag . ">\n"
		. '<!-- /wp:heading -->';
}

/**
 * Insert or update a post by slug.
 *
 * @param string $slug    Post name.
 * @param string $title   Post title.
 * @param string $content Post content.
 * @param int    $thumb   Attachment ID, or 0.
 * @return void
 */
function aftoc_e2e_upsert_post( $slug, $title, $content, $thumb ) {
	$existing = get_page_by_path( $slug, OBJECT, 'post' );
	$post_id  = wp_insert_post(
		array(
			'ID'            => $existing ? (int) $existing->ID : 0,
			'post_title'    => $title,
			'post_name'     => $slug,
			'post_status'   => 'publish',
			'post_type'     => 'post',
			'post_date'     => '2026-01-15 12:00:00',
			'post_date_gmt' => '2026-01-15 12:00:00',
			'post_content'  => $content,
		),
		true
	);
	if ( is_wp_error( $post_id ) ) {
		fwrite( STDERR, $post_id->get_error_message() . PHP_EOL ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite
		exit( 1 );
	}
	if ( $thumb ) {
		set_post_thumbnail( $post_id, $thumb );
	}
}

$aftoc_e2e_body = aftoc_e2e_paragraph() . "\n\n" . aftoc_e2e_paragraph();

$aftoc_e2e_basic = aftoc_e2e_paragraph() . "\n\n"
	. aftoc_e2e_heading( 'why-a-toc', 'Why a table of contents helps' ) . "\n\n"
	. aftoc_e2e_paragraph() . "\n\n"
	. aftoc_e2e_heading( 'in-content-and-floating', 'In content and floating', 3 ) . "\n\n"
	. $aftoc_e2e_body . "\n\n"
	. aftoc_e2e_heading( 'choosing-headings', 'How the plugin chooses headings' ) . "\n\n"
	. $aftoc_e2e_body . "\n\n"
	. aftoc_e2e_heading( 'small-screen', 'Reading on a small screen' ) . "\n\n"
	. $aftoc_e2e_body . "\n\n"
	. aftoc_e2e_heading( 'practical-tips', 'A few practical tips' ) . "\n\n"
	. $aftoc_e2e_body . "\n\n"
	. aftoc_e2e_heading( 'what-next', 'What to try next' ) . "\n\n"
	. $aftoc_e2e_body;

$aftoc_e2e_code = "function wide_demo() {\n    return 'The side column starts to the right of this block.';\n}\n";
$aftoc_e2e_code = str_repeat( $aftoc_e2e_code, 10 );

$aftoc_e2e_wide = aftoc_e2e_paragraph() . "\n\n"
	. aftoc_e2e_heading( 'wide-opening', 'A wide opening' ) . "\n\n"
	. "<!-- wp:code {\"align\":\"wide\"} -->\n<pre class=\"wp-block-code alignwide\"><code>" . esc_html( $aftoc_e2e_code ) . "</code></pre>\n<!-- /wp:code -->\n\n"
	. '<!-- wp:image {"align":"wide","id":' . (int) $aftoc_e2e_attachment . ',"sizeSlug":"full"} -->' . "\n"
	. '<figure class="wp-block-image alignwide"><img src="' . esc_url( $aftoc_e2e_image_url ) . '" alt="Wide figure"/></figure>' . "\n"
	. "<!-- /wp:image -->\n\n"
	. $aftoc_e2e_body . "\n\n"
	. aftoc_e2e_heading( 'wide-second', 'Past the wide blocks' ) . "\n\n"
	. $aftoc_e2e_body . "\n\n"
	. aftoc_e2e_heading( 'wide-third', 'Still reading' ) . "\n\n"
	. $aftoc_e2e_body . "\n\n"
	. aftoc_e2e_heading( 'wide-fourth', 'The side column' ) . "\n\n"
	. $aftoc_e2e_body . "\n\n"
	. aftoc_e2e_heading( 'wide-closing', 'The end' ) . "\n\n"
	. $aftoc_e2e_body;

aftoc_e2e_upsert_post( 'toc-basics', 'A long guide to heading structure', $aftoc_e2e_basic, $aftoc_e2e_attachment );
aftoc_e2e_upsert_post( 'toc-wide', 'Wide title, image, and code', $aftoc_e2e_wide, $aftoc_e2e_attachment );
