<?php
/**
 * Render the automatic table of contents.
 *
 * @package Auto_Floating_TOC
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Inserts heading ids and a TOC into post content via render_block.
 */
class AFTOC_Toc {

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
	 * Hook block filters.
	 */
	public function register() {
		add_filter( 'render_block', array( $this, 'mark_manual' ), 10, 2 );
		add_filter( 'render_block', array( $this, 'render' ), 20, 2 );
	}

	/**
	 * Whether the plugin should run on this request.
	 *
	 * @return bool
	 */
	public function is_enabled() {
		$enabled = true;
		if ( is_admin() || is_feed() ) {
			$enabled = false;
		} elseif ( ! is_singular( $this->settings->get_param( 'post_types' ) ) ) {
			$enabled = false;
		}

		/**
		 * Filter whether Juanma Floating TOC runs on the current request.
		 *
		 * @param bool $enabled Whether to generate a TOC.
		 */
		return (bool) apply_filters( 'aftoc_enabled', $enabled );
	}

	/**
	 * Title shown above the TOC list.
	 *
	 * @param int $post_id Post ID.
	 * @return string
	 */
	public function get_label( $post_id ) {
		$label = (string) $this->settings->get_param( 'label' );
		if ( '' === $label ) {
			$label = __( 'On this page', 'juanma-floating-toc' );
		}

		/**
		 * Filter the TOC heading label for a post.
		 *
		 * Use this to vary the title by post language (for example a custom
		 * meta field, Polylang, or WPML) without forking the plugin.
		 *
		 * @param string $label   The title.
		 * @param int    $post_id Post ID.
		 */
		return (string) apply_filters( 'aftoc_label', $label, $post_id );
	}

	/**
	 * Mark or remove hand-written TOCs so they can be hidden.
	 *
	 * @param string $content Block HTML.
	 * @param array  $block   Parsed block.
	 * @return string
	 */
	public function mark_manual( $content, $block ) {
		if ( ! $this->is_enabled() || ! $this->settings->get_param( 'hide_manual' ) ) {
			return $content;
		}

		$name = isset( $block['blockName'] ) ? $block['blockName'] : '';

		$removed = array( 'telex/floating-toc-link', 'core/table-of-contents' );
		/**
		 * Block names that should be dropped when a hand-written TOC is hidden.
		 *
		 * @param string[] $removed Block names.
		 */
		$removed = apply_filters( 'aftoc_removed_blocks', $removed );
		if ( in_array( $name, (array) $removed, true ) ) {
			return '';
		}

		if ( 'core/heading' === $name ) {
			$text   = strtolower( $this->plain_text( $content ) );
			$titles = array(
				'table of contents',
				'contents',
				'índice',
				'indice',
				'tabla de contenidos',
				'tabla de contenido',
			);
			if ( in_array( $text, $titles, true ) || preg_match( '/^tabla de contenidos?$/u', $text ) ) {
				return $this->add_class( $content, 'aftoc-manual' );
			}
		}

		if ( 'core/list' === $name ) {
			preg_match_all( '/<a\s[^>]*href="([^"]*)"[^>]*>/i', $content, $matches );
			$links = isset( $matches[0] ) ? $matches[0] : array();
			if ( count( $links ) < 3 ) {
				return $content;
			}
			$self    = untrailingslashit( get_permalink( get_queried_object_id() ) );
			$anchors = 0;
			foreach ( $matches[1] as $i => $href ) {
				if ( str_starts_with( $href, '#' ) || str_contains( $matches[0][ $i ], 'wp-block-table-of-contents__entry' ) ) {
					++$anchors;
					continue;
				}
				$pos = strpos( $href, '#' );
				if ( false !== $pos && untrailingslashit( substr( $href, 0, $pos ) ) === $self ) {
					++$anchors;
				}
			}
			if ( count( $links ) === $anchors ) {
				return $this->add_class( $content, 'aftoc-manual' );
			}
		}

		return $content;
	}

	/**
	 * Add ids to headings, build the TOC, and insert it into post content.
	 *
	 * @param string $content Block HTML.
	 * @param array  $block   Parsed block.
	 * @return string
	 */
	public function render( $content, $block ) {
		if ( 'core/post-content' !== ( isset( $block['blockName'] ) ? $block['blockName'] : '' ) ) {
			return $content;
		}
		if ( ! $this->is_enabled() ) {
			return $content;
		}
		if ( get_the_ID() !== get_queried_object_id() ) {
			return $content;
		}

		$max_level = (int) $this->settings->get_param( 'max_level' );
		/**
		 * Filter the deepest heading level included in the TOC (2–4).
		 *
		 * @param int $max_level Maximum heading level.
		 */
		$max_level = (int) apply_filters( 'aftoc_max_level', $max_level );
		$max_level = min( 4, max( 2, $max_level ) );
		$pattern   = '/<h([2-' . $max_level . '])(\\s[^>]*)?>(.*?)<\\/h\\1>/is';

		preg_match_all( '/\\sid="([^"]+)"/', $content, $id_matches );
		$used    = array_fill_keys( $id_matches[1], true );
		$entries = array();

		$content = preg_replace_callback(
			$pattern,
			function ( $heading ) use ( &$used, &$entries ) {
				$attrs = isset( $heading[2] ) ? $heading[2] : '';
				if ( str_contains( $attrs, 'aftoc-manual' ) ) {
					return $heading[0];
				}
				$text = $this->plain_text( $heading[3] );
				if ( '' === $text ) {
					return $heading[0];
				}
				if ( preg_match( '/\\sid="([^"]+)"/', $attrs, $id_match ) ) {
					$id = $id_match[1];
				} else {
					$base = sanitize_title( $text );
					$base = '' !== $base ? $base : 'section';
					$id   = $base;
					$i    = 2;
					while ( isset( $used[ $id ] ) ) {
						$id = $base . '-' . $i;
						++$i;
					}
					$used[ $id ] = true;
					$attrs      .= ' id="' . esc_attr( $id ) . '"';
				}
				$entries[] = array(
					'level' => (int) $heading[1],
					'id'    => $id,
					'text'  => $text,
				);
				return '<h' . $heading[1] . $attrs . '>' . $heading[3] . '</h' . $heading[1] . '>';
			},
			$content
		);

		$top_level = 0;
		foreach ( $entries as $entry ) {
			if ( 2 === $entry['level'] ) {
				++$top_level;
			}
		}

		$min = (int) $this->settings->get_param( 'min_sections' );
		/**
		 * Filter the minimum number of h2 headings required to show a TOC.
		 *
		 * @param int $min Minimum h2 count.
		 */
		$min = (int) apply_filters( 'aftoc_min_sections', $min );
		if ( $top_level < max( 1, $min ) ) {
			return $content;
		}

		/**
		 * Filter the list of TOC entries before markup is built.
		 *
		 * @param array $entries List of id/level/text rows.
		 * @param int   $post_id Post ID.
		 */
		$entries = apply_filters( 'aftoc_entries', $entries, get_queried_object_id() );
		if ( empty( $entries ) || ! is_array( $entries ) ) {
			return $content;
		}

		$toc = $this->build_markup( $entries, get_queried_object_id() );

		if ( preg_match( '/<(?:ul|ol|h[1-6])\\b[^>]*aftoc-manual/', $content, $manual, PREG_OFFSET_CAPTURE ) ) {
			$at = $manual[0][1];
		} else {
			preg_match( '/<h[2-4]\\b[^>]*\\sid="' . preg_quote( $entries[0]['id'], '/' ) . '"/', $content, $first, PREG_OFFSET_CAPTURE );
			$at = $first ? $first[0][1] : 0;
		}

		return substr( $content, 0, $at ) . $toc . substr( $content, $at );
	}

	/**
	 * Build the nav markup.
	 *
	 * @param array $entries TOC entries.
	 * @param int   $post_id Post ID.
	 * @return string
	 */
	private function build_markup( $entries, $post_id ) {
		$label    = $this->get_label( $post_id );
		$floating = $this->settings->get_param( 'floating' ) ? 'true' : 'false';
		$layout   = (string) apply_filters( 'aftoc_float_layout', 'auto' );
		$layout   = 'corner' === $layout ? 'corner' : 'auto';
		$n        = 0;
		$items    = '';
		$open     = false;
		$sub      = false;

		foreach ( $entries as $entry ) {
			$link = '<a href="#' . esc_attr( $entry['id'] ) . '">';
			if ( 2 === (int) $entry['level'] ) {
				$items .= ( $sub ? '</ol>' : '' ) . ( $open ? '</li>' : '' );
				$sub    = false;
				$open   = true;
				++$n;
				$items .= '<li class="aftoc__item is-h2">' . $link
					. '<span class="aftoc__num" aria-hidden="true">' . esc_html( sprintf( '%02d', $n ) ) . '</span>'
					. '<span class="aftoc__label">' . esc_html( $entry['text'] ) . '</span></a>';
			} else {
				if ( $open && ! $sub ) {
					$items .= '<ol class="aftoc__sub">';
					$sub    = true;
				}
				$level  = (int) $entry['level'];
				$items .= '<li class="aftoc__item is-h' . $level . '">' . $link
					. '<span class="aftoc__label">' . esc_html( $entry['text'] ) . '</span></a></li>';
			}
		}
		$items .= ( $sub ? '</ol>' : '' ) . ( $open ? '</li>' : '' );

		return '<nav class="aftoc" aria-labelledby="aftoc-title" data-label="' . esc_attr( $label ) . '" data-floating="' . esc_attr( $floating ) . '" data-layout="' . esc_attr( $layout ) . '">'
			. '<p class="aftoc__title" id="aftoc-title">' . esc_html( $label ) . '</p>'
			. '<ol class="aftoc__list">' . $items . '</ol></nav>';
	}

	/**
	 * Plain text of an HTML fragment.
	 *
	 * @param string $html HTML.
	 * @return string
	 */
	private function plain_text( $html ) {
		return trim( preg_replace( '/\\s+/u', ' ', html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' ) ) );
	}

	/**
	 * Add a class to the first tag of an HTML fragment.
	 *
	 * @param string $html  HTML.
	 * @param string $class_name Class name.
	 * @return string
	 */
	private function add_class( $html, $class_name ) {
		$processor = new WP_HTML_Tag_Processor( $html );
		if ( $processor->next_tag() ) {
			$processor->add_class( $class_name );
			return $processor->get_updated_html();
		}
		return $html;
	}
}
