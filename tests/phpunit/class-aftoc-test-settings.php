<?php
/**
 * Settings sanitization and defaults.
 *
 * @package Auto_Floating_TOC
 */

/**
 * Exercises AFTOC_Settings.
 */
class AFTOC_Test_Settings extends WP_UnitTestCase {

	/**
	 * Settings instance.
	 *
	 * @var AFTOC_Settings
	 */
	private $settings;

	/**
	 * Create a fresh settings object and drop any stored option.
	 */
	public function setUp(): void {
		parent::setUp();
		$this->settings = new AFTOC_Settings();
		delete_option( AFTOC_Settings::OPTION );
	}

	/**
	 * Defaults match the values the settings screen documents.
	 */
	public function test_defaults() {
		$this->assertSame(
			array(
				'min_sections' => 3,
				'max_level'    => 3,
				'label'        => '',
				'floating'     => true,
				'hide_manual'  => true,
				'post_types'   => array( 'post' ),
				'disable_css'  => false,
			),
			$this->settings->defaults()
		);
	}

	/**
	 * Stored values overlay the defaults, and a partial option keeps the rest.
	 */
	public function test_get_merges_stored_option_over_defaults() {
		update_option(
			AFTOC_Settings::OPTION,
			array(
				'min_sections' => 5,
				'label'        => 'Sections',
			)
		);

		$all = $this->settings->get();

		$this->assertSame( 5, $all['min_sections'] );
		$this->assertSame( 'Sections', $all['label'] );
		$this->assertSame( 3, $all['max_level'] );
		$this->assertTrue( $all['floating'] );
		$this->assertSame( array( 'post' ), $all['post_types'] );
		$this->assertSame( 5, $this->settings->get_param( 'min_sections' ) );
	}

	/**
	 * A non-array option is ignored.
	 */
	public function test_get_ignores_non_array_option() {
		update_option( AFTOC_Settings::OPTION, 'broken' );

		$this->assertSame( $this->settings->defaults(), $this->settings->get() );
	}

	/**
	 * Unknown keys use the caller fallback.
	 */
	public function test_get_param_fallback_for_missing_key() {
		$this->assertNull( $this->settings->get_param( 'not_a_setting' ) );
		$this->assertSame( 'fallback', $this->settings->get_param( 'not_a_setting', 'fallback' ) );
	}

	/**
	 * A non-array submission is replaced with the defaults.
	 */
	public function test_sanitize_non_array_returns_defaults() {
		$this->assertSame( $this->settings->defaults(), $this->settings->sanitize( null ) );
		$this->assertSame( $this->settings->defaults(), $this->settings->sanitize( 'nope' ) );
	}

	/**
	 * Minimum headings are clamped to 1–20.
	 */
	public function test_sanitize_min_sections_is_clamped() {
		$this->assertSame( 1, $this->settings->sanitize( array( 'min_sections' => 0 ) )['min_sections'] );
		$this->assertSame( 4, $this->settings->sanitize( array( 'min_sections' => -4 ) )['min_sections'] );
		$this->assertSame( 1, $this->settings->sanitize( array( 'min_sections' => 'abc' ) )['min_sections'] );
		$this->assertSame( 12, $this->settings->sanitize( array( 'min_sections' => '12' ) )['min_sections'] );
		$this->assertSame( 20, $this->settings->sanitize( array( 'min_sections' => 100 ) )['min_sections'] );
		$this->assertSame( 3, $this->settings->sanitize( array() )['min_sections'] );
	}

	/**
	 * Only heading depths 2, 3 and 4 are accepted.
	 */
	public function test_sanitize_max_level_allows_two_through_four() {
		$this->assertSame( 2, $this->settings->sanitize( array( 'max_level' => 2 ) )['max_level'] );
		$this->assertSame( 3, $this->settings->sanitize( array( 'max_level' => 3 ) )['max_level'] );
		$this->assertSame( 4, $this->settings->sanitize( array( 'max_level' => '4' ) )['max_level'] );
		$this->assertSame( 3, $this->settings->sanitize( array( 'max_level' => 1 ) )['max_level'] );
		$this->assertSame( 3, $this->settings->sanitize( array( 'max_level' => 9 ) )['max_level'] );
		$this->assertSame( 3, $this->settings->sanitize( array() )['max_level'] );
	}

	/**
	 * The title is plain text.
	 */
	public function test_sanitize_label_strips_markup() {
		$clean = $this->settings->sanitize(
			array(
				'label' => '  Hello <b>there</b>  ',
			)
		);

		$this->assertSame( 'Hello there', $clean['label'] );
	}

	/**
	 * Checkboxes follow the Settings API: a missing or "0" value is off.
	 */
	public function test_sanitize_booleans() {
		$off = $this->settings->sanitize( array() );
		$this->assertFalse( $off['floating'] );
		$this->assertFalse( $off['hide_manual'] );
		$this->assertFalse( $off['disable_css'] );

		$zero = $this->settings->sanitize(
			array(
				'floating'    => '0',
				'hide_manual' => '0',
				'disable_css' => '0',
			)
		);
		$this->assertFalse( $zero['floating'] );
		$this->assertFalse( $zero['hide_manual'] );
		$this->assertFalse( $zero['disable_css'] );

		$on = $this->settings->sanitize(
			array(
				'floating'    => '1',
				'hide_manual' => '1',
				'disable_css' => '1',
			)
		);
		$this->assertTrue( $on['floating'] );
		$this->assertTrue( $on['hide_manual'] );
		$this->assertTrue( $on['disable_css'] );
	}

	/**
	 * Post types are limited to public, non-attachment types.
	 */
	public function test_sanitize_post_types() {
		register_post_type(
			'aftoc_book',
			array(
				'public' => true,
				'label'  => 'Book',
			)
		);
		register_post_type(
			'aftoc_note',
			array(
				'public' => false,
				'label'  => 'Note',
			)
		);

		$clean = $this->settings->sanitize(
			array(
				'post_types' => array( 'page', 'attachment', 'aftoc_book', 'aftoc_note', 'nope', 'Post' ),
			)
		);

		$this->assertSame( array( 'page', 'aftoc_book', 'post' ), $clean['post_types'] );
		$this->assertSame( array( 'post' ), $this->settings->sanitize( array( 'post_types' => array() ) )['post_types'] );
		$this->assertSame( array( 'post' ), $this->settings->sanitize( array( 'post_types' => 'page' ) )['post_types'] );

		unregister_post_type( 'aftoc_book' );
		unregister_post_type( 'aftoc_note' );
	}

	/**
	 * Unknown input keys are dropped.
	 */
	public function test_sanitize_drops_unknown_keys() {
		$clean = $this->settings->sanitize(
			array(
				'extra' => 'kept?',
			)
		);

		$this->assertArrayNotHasKey( 'extra', $clean );
		$this->assertSame( array_keys( $this->settings->defaults() ), array_keys( $clean ) );
	}

	/**
	 * The public type list offers posts and pages, not attachments.
	 */
	public function test_available_post_types() {
		$types = $this->settings->available_post_types();

		$this->assertArrayHasKey( 'post', $types );
		$this->assertArrayHasKey( 'page', $types );
		$this->assertArrayNotHasKey( 'attachment', $types );
	}
}
