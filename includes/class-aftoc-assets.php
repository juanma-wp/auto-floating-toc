<?php
/**
 * Front-end scripts and styles.
 *
 * @package Auto_Floating_TOC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Enqueues the TOC stylesheet and script on singular views.
 */
class AFTOC_Assets {

	/**
	 * Settings.
	 *
	 * @var AFTOC_Settings
	 */
	private $settings;

	/**
	 * Constructor.
	 *
	 * @param AFTOC_Settings $settings Settings.
	 */
	public function __construct( AFTOC_Settings $settings ) {
		$this->settings = $settings;
	}

	/**
	 * Hook enqueue.
	 */
	public function register() {
		add_action( 'wp_enqueue_scripts', array( $this, 'enqueue' ) );
	}

	/**
	 * Enqueue assets when a TOC may appear.
	 */
	public function enqueue() {
		if ( ! aftoc()->toc->is_enabled() ) {
			return;
		}

		$disable_css = (bool) $this->settings->get_param( 'disable_css' );
		/**
		 * Filter whether the default TOC stylesheet is loaded.
		 *
		 * @param bool $disable_css True to skip the default CSS.
		 */
		$disable_css = (bool) apply_filters( 'aftoc_disable_css', $disable_css );

		if ( ! $disable_css ) {
			$css_path = AFTOC_DIR . 'assets/css/toc.css';
			wp_enqueue_style(
				'aftoc-toc',
				plugins_url( 'assets/css/toc.css', AFTOC_FILE ),
				array(),
				(string) filemtime( $css_path )
			);
		}

		$js_path = AFTOC_DIR . 'assets/js/toc.js';
		wp_enqueue_script(
			'aftoc-toc',
			plugins_url( 'assets/js/toc.js', AFTOC_FILE ),
			array(),
			(string) filemtime( $js_path ),
			array(
				'strategy'  => 'defer',
				'in_footer' => true,
			)
		);
	}
}
