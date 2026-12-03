<?php
/**
 * Plugin bootstrap.
 *
 * @package Auto_Floating_TOC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers hooks for settings, rendering, and assets.
 */
class AFTOC_Plugin {

	/**
	 * Singleton instance.
	 *
	 * @var AFTOC_Plugin|null
	 */
	private static $instance = null;

	/**
	 * Settings handler.
	 *
	 * @var AFTOC_Settings
	 */
	public $settings;

	/**
	 * TOC renderer.
	 *
	 * @var AFTOC_Toc
	 */
	public $toc;

	/**
	 * Asset loader.
	 *
	 * @var AFTOC_Assets
	 */
	public $assets;

	/**
	 * Get the shared instance.
	 *
	 * @return AFTOC_Plugin
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Hook everything up.
	 */
	private function __construct() {
		$this->settings = new AFTOC_Settings();
		$this->toc      = new AFTOC_Toc( $this->settings );
		$this->assets   = new AFTOC_Assets( $this->settings );

		$this->settings->register();
		$this->toc->register();
		$this->assets->register();
	}
}
