/**
 * Shared Playwright steps for the floating TOC.
 */

/**
 * Scroll until the in-content card has left the reading position.
 *
 * @param {import('@playwright/test').Page} page
 */
async function scrollPastToc( page ) {
	await page.evaluate( () => {
		const toc = document.querySelector( '.aftoc' );
		const header = document.querySelector(
			'.site-header, header.wp-block-template-part, .wp-site-blocks > header, header[role="banner"]'
		);
		const offset =
			Math.max( 0, header ? header.getBoundingClientRect().bottom : 0 ) +
			24;
		const bottom = toc.getBoundingClientRect().bottom + window.scrollY;
		window.scrollTo( 0, bottom - offset + 80 );
	} );
	await page.waitForFunction( () =>
		document
			.querySelector( '.aftoc-float' )
			?.classList.contains( 'is-shown' )
	);
}

/**
 * Put a heading just above the active-section line used by the script.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string}                          id
 */
async function scrollHeadingAboveOffset( page, id ) {
	await page.evaluate( ( headingId ) => {
		const el = document.getElementById( headingId );
		const top = el.getBoundingClientRect().top + window.scrollY;
		// The header scrolls away, so the script's offset collapses to 24px.
		// Park the heading above that line (top <= 32).
		window.scrollTo( 0, top - 8 );
	}, id );
	await page.waitForFunction(
		( headingId ) =>
			document
				.querySelector( '.aftoc a[href="#' + headingId + '"]' )
				?.classList.contains( 'is-active' ),
		id
	);
}

module.exports = {
	scrollPastToc,
	scrollHeadingAboveOffset,
};
