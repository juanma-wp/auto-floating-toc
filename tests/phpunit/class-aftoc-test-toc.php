<?php
/**
 * Table of contents rendering.
 *
 * @package Auto_Floating_TOC
 */

/**
 * Exercises AFTOC_Toc against a real WordPress post query.
 */
class AFTOC_Test_Toc extends WP_UnitTestCase {

	/**
	 * Drop options and filters left by a previous test.
	 */
	public function setUp(): void {
		parent::setUp();
		delete_option( AFTOC_Settings::OPTION );
		remove_all_filters( 'aftoc_enabled' );
		remove_all_filters( 'aftoc_label' );
		remove_all_filters( 'aftoc_min_sections' );
		remove_all_filters( 'aftoc_max_level' );
		remove_all_filters( 'aftoc_entries' );
		remove_all_filters( 'aftoc_float_layout' );
		remove_all_filters( 'aftoc_removed_blocks' );
	}

	/**
	 * Three h2 headings produce a nav inserted before the first of them.
	 */
	public function test_inserts_toc_before_first_heading() {
		$html = $this->render_singular( $this->sample_headings() );

		$this->assertStringContainsString( 'class="aftoc"', $html );
		$this->assertLessThan( strpos( $html, 'id="why-a-table-of-contents-helps"' ), strpos( $html, 'class="aftoc"' ) );
		$this->assertStringContainsString( 'aria-labelledby="aftoc-title"', $html );
		$this->assertStringContainsString( 'data-label="On this page"', $html );
		$this->assertStringContainsString( 'data-floating="true"', $html );
		$this->assertStringContainsString( 'data-layout="auto"', $html );
		$this->assertStringContainsString( '>On this page<', $html );
		$this->assertStringContainsString( '>01<', $html );
		$this->assertStringContainsString( '>02<', $html );
		$this->assertStringContainsString( '>03<', $html );
		$this->assertStringContainsString( 'class="aftoc__item is-h3"', $html );
		$this->assertStringContainsString( 'href="#in-content-and-floating"', $html );
		$this->assertStringNotContainsString( 'ignored-by-default', $html );
	}

	/**
	 * Nested h3 markup sits inside the preceding h2 item.
	 */
	public function test_nests_subsections_under_the_parent_h2() {
		$html = $this->render_singular( $this->sample_headings() );

		$this->assertMatchesRegularExpression(
			'/class="aftoc__item is-h2">.*class="aftoc__sub">\s*<li class="aftoc__item is-h3">/s',
			$html
		);
	}

	/**
	 * Fewer h2 headings than the minimum skips the nav, but still adds missing ids.
	 */
	public function test_skips_toc_when_there_are_too_few_h2_headings() {
		$html = $this->render_singular( '<h2>Only one</h2><p>Text.</p><h2>Only two</h2>' );

		$this->assertStringNotContainsString( 'class="aftoc"', $html );
		$this->assertStringContainsString( 'id="only-one"', $html );
		$this->assertStringContainsString( 'id="only-two"', $html );
	}

	/**
	 * The minimum can be lowered from the settings.
	 */
	public function test_respects_min_sections_setting() {
		update_option(
			AFTOC_Settings::OPTION,
			array(
				'min_sections' => 2,
			)
		);

		$html = $this->render_singular( '<h2>Only one</h2><h2>Only two</h2>' );

		$this->assertStringContainsString( 'class="aftoc"', $html );
		$this->assertStringContainsString( 'href="#only-one"', $html );
		$this->assertStringContainsString( 'href="#only-two"', $html );
	}

	/**
	 * Heading depth follows the max level setting.
	 */
	public function test_respects_max_level_setting() {
		update_option(
			AFTOC_Settings::OPTION,
			array(
				'max_level' => 2,
			)
		);
		$h2_only = $this->render_singular( $this->sample_headings() );
		$this->assertStringNotContainsString( 'is-h3', $h2_only );
		$this->assertStringNotContainsString( 'id="in-content-and-floating"', $h2_only );

		update_option(
			AFTOC_Settings::OPTION,
			array(
				'max_level' => 4,
			)
		);
		$with_h4 = $this->render_singular( $this->sample_headings() );
		$this->assertStringContainsString( 'id="ignored-by-default"', $with_h4 );
		$this->assertStringContainsString( 'class="aftoc__item is-h4"', $with_h4 );
	}

	/**
	 * A saved title replaces the translated default, and floating can be turned off.
	 */
	public function test_respects_label_and_floating_settings() {
		update_option(
			AFTOC_Settings::OPTION,
			array(
				'label'    => 'Contents',
				'floating' => false,
			)
		);

		$html = $this->render_singular( $this->sample_headings() );

		$this->assertStringContainsString( 'data-label="Contents"', $html );
		$this->assertStringContainsString( '>Contents<', $html );
		$this->assertStringContainsString( 'data-floating="false"', $html );
		$this->assertStringNotContainsString( 'On this page', $html );
	}

	/**
	 * An author-supplied id is kept, including when it contains a regex metacharacter.
	 */
	public function test_keeps_existing_heading_ids() {
		$html = $this->render_singular(
			'<h2 id="kept-id">Hello</h2><h2 id="a+b">A plus b</h2><h2>Third section</h2>'
		);

		$this->assertStringContainsString( 'id="kept-id"', $html );
		$this->assertStringContainsString( 'href="#kept-id"', $html );
		$this->assertStringContainsString( 'id="a+b"', $html );
		$this->assertStringContainsString( 'href="#a+b"', $html );
		$this->assertStringContainsString( 'id="third-section"', $html );
		$this->assertStringNotContainsString( 'id="hello"', $html );
	}

	/**
	 * Repeated heading text gets a numeric suffix, and ids already in the content are avoided.
	 */
	public function test_generates_unique_ids_for_duplicates() {
		$duplicates = $this->render_singular( '<h2>Hello</h2><h2>Hello</h2><h2>Hello</h2>' );
		$this->assertStringContainsString( 'id="hello"', $duplicates );
		$this->assertStringContainsString( 'id="hello-2"', $duplicates );
		$this->assertStringContainsString( 'id="hello-3"', $duplicates );

		$collision = $this->render_singular(
			'<p id="hello">Note.</p><h2>Hello</h2><h2>Other section</h2><h2>More section</h2>'
		);
		$this->assertStringContainsString( 'id="hello-2"', $collision );
		$this->assertSame( 1, preg_match_all( '/id="hello"(?!-)/', $collision ) );
	}

	/**
	 * Ids are sanitize_title() slugs: accents are folded, characters with no
	 * ASCII fold are percent-encoded, and a heading that slugs to nothing
	 * becomes "section".
	 */
	public function test_generates_ids_for_non_ascii_headings() {
		$html = $this->render_singular(
			'<h2>Café au lait</h2><h2>Über die Straße</h2><h2>Café au lait</h2><h2>日本語</h2><h2>!!!</h2>'
		);

		$this->assertStringContainsString( 'id="cafe-au-lait"', $html );
		$this->assertStringContainsString( 'id="uber-die-strase"', $html );
		$this->assertStringContainsString( 'id="cafe-au-lait-2"', $html );
		$this->assertStringContainsString( 'id="%e6%97%a5%e6%9c%ac%e8%aa%9e"', $html );
		$this->assertStringContainsString( 'href="#%e6%97%a5%e6%9c%ac%e8%aa%9e"', $html );
		$this->assertStringContainsString( 'id="section"', $html );
		$this->assertStringContainsString( 'href="#section"', $html );
	}

	/**
	 * Entities and extra whitespace are folded into the slug and the visible label.
	 */
	public function test_plain_text_decodes_entities_and_collapses_space() {
		$html = $this->render_singular( '<h2>Rock &amp; Roll</h2><h2>Hello   World</h2><h2>Third</h2>' );

		$this->assertStringContainsString( 'id="rock-roll"', $html );
		$this->assertStringContainsString( '>Rock &amp; Roll<', $html );
		$this->assertStringContainsString( 'id="hello-world"', $html );
	}

	/**
	 * An empty heading is ignored and does not count toward the minimum.
	 */
	public function test_skips_empty_headings() {
		$html = $this->render_singular( '<h2>   </h2><h2>One</h2><h2>Two</h2><h2><em></em></h2>' );

		$this->assertStringNotContainsString( 'class="aftoc"', $html );
		$this->assertStringContainsString( 'id="one"', $html );
		$this->assertStringContainsString( 'id="two"', $html );
	}

	/**
	 * A hand-written heading marked by the plugin is not listed, and the nav is placed before it.
	 */
	public function test_skips_manual_heading_and_inserts_before_it() {
		$html = $this->render_singular(
			'<h2 class="wp-block-heading aftoc-manual">Table of Contents</h2>'
			. '<h2>Alpha section</h2><h2>Beta section</h2><h2>Gamma section</h2>'
		);

		$this->assertStringNotContainsString( 'href="#table-of-contents"', $html );
		$this->assertLessThan( strpos( $html, 'aftoc-manual' ), strpos( $html, 'class="aftoc"' ) );
		$this->assertStringContainsString( 'href="#alpha-section"', $html );
	}

	/**
	 * The plugin hooks render_block, and a real Post Content block instance receives the nav.
	 */
	public function test_render_block_filter_builds_the_toc() {
		$this->assertSame( 10, has_filter( 'render_block', array( aftoc()->toc, 'mark_manual' ) ) );
		$this->assertSame( 20, has_filter( 'render_block', array( aftoc()->toc, 'render' ) ) );

		$post_id = self::factory()->post->create(
			array(
				'post_status'  => 'publish',
				'post_title'   => 'Filtered',
				'post_content' => 'placeholder',
			)
		);
		$this->go_to( get_permalink( $post_id ) );

		$wp_block = new WP_Block(
			array(
				'blockName'    => 'core/post-content',
				'attrs'        => array(),
				'innerHTML'    => '',
				'innerContent' => array(),
			)
		);
		$html     = apply_filters(
			'render_block',
			$this->sample_headings(),
			array(
				'blockName' => 'core/post-content',
			),
			$wp_block
		);

		$this->assertStringContainsString( 'class="aftoc"', $html );
	}

	/**
	 * Other blocks, and a post that is not the one being queried, are left alone.
	 */
	public function test_ignores_other_blocks_and_nested_queries() {
		$outer = self::factory()->post->create(
			array(
				'post_status' => 'publish',
				'post_title'  => 'Outer',
			)
		);
		$inner = self::factory()->post->create(
			array(
				'post_status' => 'publish',
				'post_title'  => 'Inner',
			)
		);
		$this->go_to( get_permalink( $outer ) );

		$paragraph = aftoc()->toc->render(
			'<p>Just a paragraph.</p>',
			array(
				'blockName' => 'core/paragraph',
			)
		);
		$this->assertSame( '<p>Just a paragraph.</p>', $paragraph );

		global $post;
		$post = get_post( $inner );
		setup_postdata( $post );
		$nested = aftoc()->toc->render(
			$this->sample_headings(),
			array(
				'blockName' => 'core/post-content',
			)
		);
		wp_reset_postdata();

		$this->assertStringNotContainsString( 'class="aftoc"', $nested );
	}

	/**
	 * Pages are skipped until the post-type setting includes them.
	 */
	public function test_respects_post_type_setting() {
		$page_id = self::factory()->post->create(
			array(
				'post_type'   => 'page',
				'post_status' => 'publish',
				'post_title'  => 'A page',
			)
		);
		$this->go_to( get_permalink( $page_id ) );

		$skipped = aftoc()->toc->render(
			$this->sample_headings(),
			array(
				'blockName' => 'core/post-content',
			)
		);
		$this->assertStringNotContainsString( 'class="aftoc"', $skipped );

		update_option(
			AFTOC_Settings::OPTION,
			array(
				'post_types' => array( 'page' ),
			)
		);
		$shown = aftoc()->toc->render(
			$this->sample_headings(),
			array(
				'blockName' => 'core/post-content',
			)
		);
		$this->assertStringContainsString( 'class="aftoc"', $shown );
	}

	/**
	 * The front page of the site is not a singular post, so no TOC is built.
	 */
	public function test_skips_when_the_request_is_not_singular() {
		$this->go_to( home_url( '/' ) );

		$html = aftoc()->toc->render(
			$this->sample_headings(),
			array(
				'blockName' => 'core/post-content',
			)
		);

		$this->assertSame( $this->sample_headings(), $html );
	}

	/**
	 * Developer filters can disable the plugin, rename it, change the threshold, or replace the entries.
	 */
	public function test_respects_developer_filters() {
		add_filter( 'aftoc_enabled', '__return_false' );
		$disabled = $this->render_singular( $this->sample_headings() );
		$this->assertSame( $this->sample_headings(), $disabled );
		remove_all_filters( 'aftoc_enabled' );

		add_filter(
			'aftoc_label',
			static function () {
				return 'On this article';
			}
		);
		$renamed = $this->render_singular( $this->sample_headings() );
		$this->assertStringContainsString( 'data-label="On this article"', $renamed );
		remove_all_filters( 'aftoc_label' );

		add_filter(
			'aftoc_min_sections',
			static function () {
				return 1;
			}
		);
		$one = $this->render_singular( '<h2>Solo</h2>' );
		$this->assertStringContainsString( 'href="#solo"', $one );
		remove_all_filters( 'aftoc_min_sections' );

		add_filter(
			'aftoc_min_sections',
			static function () {
				return 0;
			}
		);
		$clamped = $this->render_singular( '<h2>Solo</h2>' );
		$this->assertStringContainsString( 'class="aftoc"', $clamped );
		remove_all_filters( 'aftoc_min_sections' );

		add_filter(
			'aftoc_max_level',
			static function () {
				return 9;
			}
		);
		$deep = $this->render_singular( $this->sample_headings() );
		$this->assertStringContainsString( 'is-h4', $deep );
		remove_all_filters( 'aftoc_max_level' );

		add_filter(
			'aftoc_max_level',
			static function () {
				return 1;
			}
		);
		$shallow = $this->render_singular( $this->sample_headings() );
		$this->assertStringNotContainsString( 'is-h3', $shallow );
		remove_all_filters( 'aftoc_max_level' );

		add_filter(
			'aftoc_entries',
			static function () {
				return array();
			}
		);
		$emptied = $this->render_singular( $this->sample_headings() );
		$this->assertStringNotContainsString( 'class="aftoc"', $emptied );
		$this->assertStringContainsString( 'id="why-a-table-of-contents-helps"', $emptied );
		remove_all_filters( 'aftoc_entries' );

		add_filter(
			'aftoc_float_layout',
			static function () {
				return 'corner';
			}
		);
		$corner = $this->render_singular( $this->sample_headings() );
		$this->assertStringContainsString( 'data-layout="corner"', $corner );
		remove_all_filters( 'aftoc_float_layout' );

		add_filter(
			'aftoc_float_layout',
			static function () {
				return 'sideways';
			}
		);
		$unknown = $this->render_singular( $this->sample_headings() );
		$this->assertStringContainsString( 'data-layout="auto"', $unknown );
	}

	/**
	 * A "Table of Contents" heading and a list of in-page links are marked so they can be hidden.
	 */
	public function test_mark_manual_hides_hand_written_tocs() {
		$post_id = self::factory()->post->create(
			array(
				'post_status' => 'publish',
				'post_title'  => 'Manual',
			)
		);
		$this->go_to( get_permalink( $post_id ) );

		$heading = aftoc()->toc->mark_manual(
			'<h2 class="wp-block-heading">Table of Contents</h2>',
			array(
				'blockName' => 'core/heading',
			)
		);
		$this->assertStringContainsString( 'aftoc-manual', $heading );

		$list = aftoc()->toc->mark_manual(
			'<ul class="wp-block-list"><li><a href="#one">One</a></li><li><a href="#two">Two</a></li><li><a href="#three">Three</a></li></ul>',
			array(
				'blockName' => 'core/list',
			)
		);
		$this->assertStringContainsString( 'aftoc-manual', $list );

		$short = aftoc()->toc->mark_manual(
			'<ul><li><a href="#one">One</a></li><li><a href="#two">Two</a></li></ul>',
			array(
				'blockName' => 'core/list',
			)
		);
		$this->assertStringNotContainsString( 'aftoc-manual', $short );

		$mixed = aftoc()->toc->mark_manual(
			'<ul><li><a href="#one">One</a></li><li><a href="#two">Two</a></li><li><a href="https://example.com/elsewhere">Away</a></li></ul>',
			array(
				'blockName' => 'core/list',
			)
		);
		$this->assertStringNotContainsString( 'aftoc-manual', $mixed );

		$removed = aftoc()->toc->mark_manual(
			'<nav>core toc</nav>',
			array(
				'blockName' => 'core/table-of-contents',
			)
		);
		$this->assertSame( '', $removed );
	}

	/**
	 * Turning the setting off leaves a hand-written heading in place.
	 */
	public function test_mark_manual_respects_hide_manual_setting() {
		update_option(
			AFTOC_Settings::OPTION,
			array(
				'hide_manual' => false,
			)
		);
		$post_id = self::factory()->post->create(
			array(
				'post_status' => 'publish',
			)
		);
		$this->go_to( get_permalink( $post_id ) );

		$heading = aftoc()->toc->mark_manual(
			'<h2>Table of Contents</h2>',
			array(
				'blockName' => 'core/heading',
			)
		);

		$this->assertStringNotContainsString( 'aftoc-manual', $heading );
	}

	/**
	 * Render a fragment as the Post Content block of a published post.
	 *
	 * @param string $html Heading markup.
	 * @return string
	 */
	private function render_singular( $html ) {
		$post_id = self::factory()->post->create(
			array(
				'post_status'  => 'publish',
				'post_title'   => 'TOC post',
				'post_content' => 'placeholder',
			)
		);
		$this->go_to( get_permalink( $post_id ) );

		return aftoc()->toc->render(
			$html,
			array(
				'blockName' => 'core/post-content',
			)
		);
	}

	/**
	 * Three h2 sections, one h3, and an h4 the default depth ignores.
	 *
	 * @return string
	 */
	private function sample_headings() {
		return '<h2>Why a table of contents helps</h2><p>Alpha.</p>'
			. '<h3>In content and floating</h3><p>Beta.</p>'
			. '<h2>How the plugin chooses headings</h2><p>Gamma.</p>'
			. '<h4>Ignored by default</h4><p>Delta.</p>'
			. '<h2>Reading on a small screen</h2><p>Epsilon.</p>';
	}
}
