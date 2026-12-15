<?php
/**
 * Plugin Name:       Juanma Floating TOC
 * Plugin URI:        https://wordpress.org/plugins/juanma-floating-toc/
 * Description:       Builds a table of contents from post headings and shows a floating copy while you read.
 * Version:           1.0.3
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Author:            JuanMa Garrido
 * Author URI:        https://juanma.codes/
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       juanma-floating-toc
 * Domain Path:       /languages
 *
 * @package Auto_Floating_TOC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'AFTOC_VERSION', '1.0.3' );
define( 'AFTOC_FILE', __FILE__ );
define( 'AFTOC_DIR', plugin_dir_path( __FILE__ ) );
define( 'AFTOC_URL', plugin_dir_url( __FILE__ ) );

require_once AFTOC_DIR . 'includes/class-aftoc-settings.php';
require_once AFTOC_DIR . 'includes/class-aftoc-toc.php';
require_once AFTOC_DIR . 'includes/class-aftoc-assets.php';
require_once AFTOC_DIR . 'includes/class-aftoc-plugin.php';

/**
 * Main plugin instance.
 *
 * @return AFTOC_Plugin
 */
function aftoc() {
	return AFTOC_Plugin::instance();
}

aftoc();
