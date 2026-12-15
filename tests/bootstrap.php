<?php
/**
 * PHPUnit bootstrap.
 *
 * @package Auto_Floating_TOC
 */

$aftoc_tests_dir = getenv( 'WP_TESTS_DIR' );
if ( ! $aftoc_tests_dir ) {
	$aftoc_tests_dir = rtrim( sys_get_temp_dir(), '/\\' ) . '/wordpress-tests-lib';
}

if ( ! file_exists( $aftoc_tests_dir . '/includes/functions.php' ) ) {
	echo 'Could not find the WordPress test library. Run composer install-tests.' . PHP_EOL;
	exit( 1 );
}

require_once $aftoc_tests_dir . '/includes/functions.php';

/**
 * Load the plugin as a must-use file so its hooks are registered.
 */
function aftoc_tests_load_plugin() {
	require dirname( __DIR__ ) . '/juanma-floating-toc.php';
}
tests_add_filter( 'muplugins_loaded', 'aftoc_tests_load_plugin' );

require $aftoc_tests_dir . '/includes/bootstrap.php';
