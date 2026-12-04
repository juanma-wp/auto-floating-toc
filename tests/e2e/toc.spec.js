const { test, expect } = require( '@playwright/test' );
const { scrollPastToc, scrollHeadingAboveOffset } = require( './helpers' );

test.beforeEach( async ( { page } ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
} );

test( 'the floating TOC appears after the in-content card scrolls away', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1440, height: 900 } );
	await page.goto( '/toc-basics/', { waitUntil: 'networkidle' } );

	await expect( page.locator( '.aftoc' ) ).toBeVisible();
	await expect( page.locator( '.aftoc-float' ) ).toBeHidden();

	await scrollPastToc( page );

	const floating = page.locator( '.aftoc-float' );
	await expect( floating ).toBeVisible();
	await expect( floating ).toHaveClass( /is-shown/ );
	await expect( floating ).toHaveAttribute( 'aria-label', 'On this page' );
} );

for ( const viewport of [
	{ width: 1920, height: 1080 },
	{ width: 1440, height: 900 },
] ) {
	test( `desktop ${ viewport.width }x${ viewport.height } uses the side column`, async ( {
		page,
	} ) => {
		await page.setViewportSize( viewport );
		await page.goto( '/toc-basics/', { waitUntil: 'networkidle' } );
		await scrollPastToc( page );

		const floating = page.locator( '.aftoc-float' );
		await expect( floating ).toHaveClass( /is-column/ );
		await expect( floating.locator( '.aftoc-float__toggle' ) ).toBeHidden();
		await expect( floating.locator( '.aftoc-float__panel' ) ).toBeVisible();
	} );

	test( `desktop ${ viewport.width }x${ viewport.height } stays a column on a wide title, image, and code`, async ( {
		page,
	} ) => {
		await page.setViewportSize( viewport );
		await page.goto( '/toc-wide/', { waitUntil: 'networkidle' } );

		const title = page.locator( '.wp-block-post-title' );
		const featured = page.locator( '.wp-block-post-featured-image' );
		await expect( title ).toHaveClass( /alignwide/ );
		await expect( featured ).toHaveClass( /alignwide/ );
		await expect(
			page.locator( '.wp-block-code.alignwide' )
		).toBeVisible();

		await scrollHeadingAboveOffset( page, 'wide-fourth' );

		const floating = page.locator( '.aftoc-float' );
		await expect( floating ).toHaveClass( /is-shown/ );
		await expect( floating ).toHaveClass( /is-column/ );
	} );
}

test( 'a narrow screen uses the corner button and its panel', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 390, height: 844 } );
	await page.goto( '/toc-basics/', { waitUntil: 'networkidle' } );
	await scrollPastToc( page );

	const floating = page.locator( '.aftoc-float' );
	const toggle = floating.locator( '.aftoc-float__toggle' );
	await expect( floating ).not.toHaveClass( /is-column/ );
	await expect( toggle ).toBeVisible();
	await expect( toggle ).toHaveAttribute( 'aria-expanded', 'false' );

	await toggle.click();
	await expect( floating ).toHaveClass( /is-open/ );
	await expect( toggle ).toHaveAttribute( 'aria-expanded', 'true' );
	await expect( floating.locator( '.aftoc-float__panel' ) ).toBeVisible();

	await floating.locator( 'a[href="#practical-tips"]' ).click();
	await expect( floating ).not.toHaveClass( /is-open/ );
	await expect( page ).toHaveURL( /#practical-tips$/ );
	await expect( page.locator( '#practical-tips' ) ).toBeInViewport();
} );

test( 'the active section changes while scrolling', async ( { page } ) => {
	await page.setViewportSize( { width: 1440, height: 900 } );
	await page.goto( '/toc-basics/', { waitUntil: 'networkidle' } );

	await scrollHeadingAboveOffset( page, 'choosing-headings' );
	await expect(
		page.locator( '.aftoc a[href="#choosing-headings"]' )
	).toHaveClass( /is-active/ );
	await expect(
		page.locator( '.aftoc-float a[href="#choosing-headings"]' )
	).toHaveAttribute( 'aria-current', 'location' );
	await expect(
		page.locator( '.aftoc a[href="#what-next"]' )
	).not.toHaveClass( /is-active/ );

	await scrollHeadingAboveOffset( page, 'what-next' );
	await expect( page.locator( '.aftoc a[href="#what-next"]' ) ).toHaveClass(
		/is-active/
	);
	await expect(
		page.locator( '.aftoc a[href="#choosing-headings"]' )
	).not.toHaveClass( /is-active/ );
	await expect(
		page.locator( '.aftoc-float a[href="#what-next"]' )
	).toHaveAttribute( 'aria-current', 'location' );
} );

test( 'an in-content anchor scrolls to that heading', async ( { page } ) => {
	await page.setViewportSize( { width: 1280, height: 800 } );
	await page.goto( '/toc-basics/', { waitUntil: 'networkidle' } );

	await page.locator( '.aftoc a[href="#what-next"]' ).click();
	await expect( page ).toHaveURL( /#what-next$/ );

	const top = await page
		.locator( '#what-next' )
		.evaluate( ( el ) => el.getBoundingClientRect().top );
	expect( top ).toBeGreaterThan( -5 );
	expect( top ).toBeLessThan( 280 );
} );
