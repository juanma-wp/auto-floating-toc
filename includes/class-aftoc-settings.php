<?php
/**
 * Settings API and options page.
 *
 * @package Auto_Floating_TOC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Stores and sanitizes plugin options.
 */
class AFTOC_Settings {

	const OPTION = 'aftoc_settings';

	/**
	 * Register the option and the settings screen.
	 */
	public function register() {
		add_action( 'admin_init', array( $this, 'register_setting' ) );
		add_action( 'admin_menu', array( $this, 'register_menu' ) );
		add_filter( 'plugin_action_links_' . plugin_basename( AFTOC_FILE ), array( $this, 'action_links' ) );
	}

	/**
	 * Default option values.
	 *
	 * @return array
	 */
	public function defaults() {
		return array(
			'min_sections' => 3,
			'max_level'    => 3,
			'label'        => '',
			'floating'     => true,
			'hide_manual'  => true,
			'post_types'   => array( 'post' ),
			'disable_css'  => false,
		);
	}

	/**
	 * Merged settings.
	 *
	 * @return array
	 */
	public function get() {
		$stored = get_option( self::OPTION, array() );
		if ( ! is_array( $stored ) ) {
			$stored = array();
		}
		return array_merge( $this->defaults(), $stored );
	}

	/**
	 * One setting value.
	 *
	 * @param string $key     Option key.
	 * @param mixed  $fallback Fallback if missing.
	 * @return mixed
	 */
	public function get_param( $key, $fallback = null ) {
		$all = $this->get();
		if ( array_key_exists( $key, $all ) ) {
			return $all[ $key ];
		}
		return $fallback;
	}

	/**
	 * Register the option with the Settings API.
	 */
	public function register_setting() {
		register_setting(
			'aftoc_settings_group',
			self::OPTION,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( $this, 'sanitize' ),
				'default'           => $this->defaults(),
				'show_in_rest'      => false,
			)
		);

		add_settings_section(
			'aftoc_main',
			__( 'Table of contents', 'juanma-floating-toc' ),
			array( $this, 'render_section' ),
			'aftoc'
		);

		add_settings_field( 'min_sections', __( 'Minimum headings', 'juanma-floating-toc' ), array( $this, 'field_min_sections' ), 'aftoc', 'aftoc_main' );
		add_settings_field( 'max_level', __( 'Heading levels', 'juanma-floating-toc' ), array( $this, 'field_max_level' ), 'aftoc', 'aftoc_main' );
		add_settings_field( 'label', __( 'Default title', 'juanma-floating-toc' ), array( $this, 'field_label' ), 'aftoc', 'aftoc_main' );
		add_settings_field( 'floating', __( 'Floating copy', 'juanma-floating-toc' ), array( $this, 'field_floating' ), 'aftoc', 'aftoc_main' );
		add_settings_field( 'hide_manual', __( 'Hide hand-written TOCs', 'juanma-floating-toc' ), array( $this, 'field_hide_manual' ), 'aftoc', 'aftoc_main' );
		add_settings_field( 'post_types', __( 'Post types', 'juanma-floating-toc' ), array( $this, 'field_post_types' ), 'aftoc', 'aftoc_main' );
		add_settings_field( 'disable_css', __( 'Disable default CSS', 'juanma-floating-toc' ), array( $this, 'field_disable_css' ), 'aftoc', 'aftoc_main' );
	}

	/**
	 * Settings section help text.
	 */
	public function render_section() {
		echo '<p>' . esc_html__( 'The table of contents is generated when the content is rendered. It is not stored in the post.', 'juanma-floating-toc' ) . '</p>';
	}

	/**
	 * Sanitize options.
	 *
	 * @param mixed $input Raw submission.
	 * @return array
	 */
	public function sanitize( $input ) {
		$defaults = $this->defaults();
		if ( ! is_array( $input ) ) {
			return $defaults;
		}

		$output                 = $defaults;
		$output['min_sections'] = max( 1, min( 20, absint( $input['min_sections'] ?? 3 ) ) );
		$max_level              = absint( $input['max_level'] ?? 3 );
		$output['max_level']    = in_array( $max_level, array( 2, 3, 4 ), true ) ? $max_level : 3;
		$output['label']        = sanitize_text_field( $input['label'] ?? '' );
		$output['floating']     = ! empty( $input['floating'] );
		$output['hide_manual']  = ! empty( $input['hide_manual'] );
		$output['disable_css']  = ! empty( $input['disable_css'] );
		$output['post_types']   = array();

		if ( ! empty( $input['post_types'] ) && is_array( $input['post_types'] ) ) {
			$allowed = $this->available_post_types();
			foreach ( $input['post_types'] as $type ) {
				$type = sanitize_key( $type );
				if ( isset( $allowed[ $type ] ) ) {
					$output['post_types'][] = $type;
				}
			}
		}
		if ( empty( $output['post_types'] ) ) {
			$output['post_types'] = array( 'post' );
		}

		return $output;
	}

	/**
	 * Public post types that can show a TOC.
	 *
	 * @return array
	 */
	public function available_post_types() {
		$types = get_post_types(
			array(
				'public' => true,
			),
			'objects'
		);
		$out   = array();
		foreach ( $types as $name => $object ) {
			if ( 'attachment' === $name ) {
				continue;
			}
			$out[ $name ] = $object->labels->singular_name;
		}
		return $out;
	}

	/**
	 * Add the settings page.
	 */
	public function register_menu() {
		add_options_page(
			__( 'Juanma Floating TOC', 'juanma-floating-toc' ),
			__( 'Juanma Floating TOC', 'juanma-floating-toc' ),
			'manage_options',
			'aftoc',
			array( $this, 'render_page' )
		);
	}

	/**
	 * Settings link on the Plugins screen.
	 *
	 * @param array $links Existing links.
	 * @return array
	 */
	public function action_links( $links ) {
		$url = admin_url( 'options-general.php?page=aftoc' );
		array_unshift(
			$links,
			'<a href="' . esc_url( $url ) . '">' . esc_html__( 'Settings', 'juanma-floating-toc' ) . '</a>'
		);
		return $links;
	}

	/**
	 * Render the settings page.
	 */
	public function render_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		echo '<div class="wrap">';
		echo '<h1>' . esc_html__( 'Juanma Floating TOC', 'juanma-floating-toc' ) . '</h1>';
		echo '<form action="options.php" method="post">';
		settings_fields( 'aftoc_settings_group' );
		do_settings_sections( 'aftoc' );
		submit_button();
		echo '</form></div>';
	}

	/**
	 * Minimum headings field.
	 */
	public function field_min_sections() {
		$value = (int) $this->get_param( 'min_sections' );
		echo '<input name="' . esc_attr( self::OPTION ) . '[min_sections]" type="number" min="1" max="20" value="' . esc_attr( (string) $value ) . '" class="small-text" /> ';
		echo '<p class="description">' . esc_html__( 'The TOC is inserted only when the content has at least this many top-level headings (h2).', 'juanma-floating-toc' ) . '</p>';
	}

	/**
	 * Heading levels field.
	 */
	public function field_max_level() {
		$value   = (int) $this->get_param( 'max_level' );
		$choices = array(
			2 => __( 'h2 only', 'juanma-floating-toc' ),
			3 => __( 'h2 and h3', 'juanma-floating-toc' ),
			4 => __( 'h2, h3 and h4', 'juanma-floating-toc' ),
		);
		echo '<select name="' . esc_attr( self::OPTION ) . '[max_level]">';
		foreach ( $choices as $level => $label ) {
			echo '<option value="' . esc_attr( (string) $level ) . '" ' . selected( $value, $level, false ) . '>' . esc_html( $label ) . '</option>';
		}
		echo '</select>';
	}

	/**
	 * Default title field.
	 */
	public function field_label() {
		$value = (string) $this->get_param( 'label' );
		echo '<input name="' . esc_attr( self::OPTION ) . '[label]" type="text" class="regular-text" value="' . esc_attr( $value ) . '" placeholder="' . esc_attr__( 'On this page', 'juanma-floating-toc' ) . '" />';
		echo '<p class="description">' . esc_html__( 'Leave empty to use the translated default (“On this page”). Developers can also filter aftoc_label per post.', 'juanma-floating-toc' ) . '</p>';
	}

	/**
	 * Floating copy checkbox.
	 */
	public function field_floating() {
		$checked = (bool) $this->get_param( 'floating' );
		echo '<label><input name="' . esc_attr( self::OPTION ) . '[floating]" type="checkbox" value="1" ' . checked( $checked, true, false ) . ' /> ';
		echo esc_html__( 'Show a floating copy of the TOC once the in-content card has scrolled away.', 'juanma-floating-toc' ) . '</label>';
	}

	/**
	 * Hide manual TOC checkbox.
	 */
	public function field_hide_manual() {
		$checked = (bool) $this->get_param( 'hide_manual' );
		echo '<label><input name="' . esc_attr( self::OPTION ) . '[hide_manual]" type="checkbox" value="1" ' . checked( $checked, true, false ) . ' /> ';
		echo esc_html__( 'Hide hand-written tables of contents (a “Table of Contents” heading, lists of in-page links, or a core Table of Contents block) when the automatic TOC is shown.', 'juanma-floating-toc' ) . '</label>';
	}

	/**
	 * Post types field.
	 */
	public function field_post_types() {
		$selected = (array) $this->get_param( 'post_types' );
		foreach ( $this->available_post_types() as $name => $label ) {
			$id = 'aftoc-type-' . $name;
			echo '<label for="' . esc_attr( $id ) . '" style="display:block;margin-bottom:0.25em;">';
			echo '<input id="' . esc_attr( $id ) . '" name="' . esc_attr( self::OPTION ) . '[post_types][]" type="checkbox" value="' . esc_attr( $name ) . '" ' . checked( in_array( $name, $selected, true ), true, false ) . ' /> ';
			echo esc_html( $label ) . ' <code>' . esc_html( $name ) . '</code></label>';
		}
	}

	/**
	 * Disable CSS checkbox.
	 */
	public function field_disable_css() {
		$checked = (bool) $this->get_param( 'disable_css' );
		echo '<label><input name="' . esc_attr( self::OPTION ) . '[disable_css]" type="checkbox" value="1" ' . checked( $checked, true, false ) . ' /> ';
		echo esc_html__( 'Do not load the plugin stylesheet. Use this if the theme provides its own styles.', 'juanma-floating-toc' ) . '</label>';
	}
}
