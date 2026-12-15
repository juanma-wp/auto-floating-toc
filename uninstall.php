<?php
/**
 * Uninstall Juanma Floating TOC.
 *
 * @package Auto_Floating_TOC
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'aftoc_settings' );

if ( is_multisite() ) {
	delete_site_option( 'aftoc_settings' );
}
