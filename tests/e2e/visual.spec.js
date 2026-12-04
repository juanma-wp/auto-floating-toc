const { test, expect } = require( '@playwright/test' );
const { scrollPastToc, scrollHeadingAboveOffset } = require( './helpers' );

const themes = [
	{ slug: 'twentytwentyfive', font: 'manrope' },
	{ slug: 'twentytwentyfour', font: 'inter' },
];

test.beforeEach( async ( { page } ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
} );

for ( const theme of themes ) {
	test( `${ theme.slug } in-content TOC follows the theme font`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 1280, height: 900 } );
		await page.goto( `/toc-basics/?aftoc-theme=${ theme.slug }`, {
			waitUntil: 'networkidle',
		} );

		await expect( page.locator( 'body' ) ).toHaveClass(
			new RegExp( theme.slug )
		);
		const family = await page
			.locator( '.aftoc' )
			.evaluate( ( el ) => window.getComputedStyle( el ).fontFamily );
		expect( family.toLowerCase() ).toContain( theme.font );

		await expect( page.locator( '.aftoc' ) ).toHaveScreenshot(
			`${ theme.slug }-in-content.png`
		);
	} );

	test( `${ theme.slug } side column`, async ( { page } ) => {
		await page.setViewportSize( { width: 1440, height: 900 } );
		await page.goto( `/toc-basics/?aftoc-theme=${ theme.slug }`, {
			waitUntil: 'networkidle',
		} );
		await scrollHeadingAboveOffset( page, 'choosing-headings' );

		const floating = page.locator( '.aftoc-float' );
		await expect( floating ).toHaveClass( /is-column/ );
		await expect( floating ).toHaveScreenshot(
			`${ theme.slug }-column.png`
		);
	} );

	test( `${ theme.slug } mobile panel`, async ( { page } ) => {
		await page.setViewportSize( { width: 390, height: 844 } );
		await page.goto( `/toc-basics/?aftoc-theme=${ theme.slug }`, {
			waitUntil: 'networkidle',
		} );
		await scrollPastToc( page );
		await page.locator( '.aftoc-float__toggle' ).click();
		await expect( page.locator( '.aftoc-float' ) ).toHaveClass( /is-open/ );
		await expect( page.locator( '.aftoc-float' ) ).toHaveScreenshot(
			`${ theme.slug }-mobile-panel.png`
		);
	} );
}
