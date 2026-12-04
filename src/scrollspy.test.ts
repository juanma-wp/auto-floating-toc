/**
 * Scrollspy against a jsdom document. The numeric rules live in layout-math;
 * this checks that the DOM adapter applies them.
 */

import { beforeEach, describe, expect, it } from '@jest/globals';
import { readingOffset, updateScrollSpy, type ScrollState } from './scrollspy';

function box( el: Element, top: number, bottom: number ): void {
	const height = bottom - top;
	el.getBoundingClientRect = () =>
		( {
			x: 0,
			y: top,
			top,
			right: 200,
			bottom,
			left: 0,
			width: 200,
			height,
			toJSON() {
				return {};
			},
		} ) as DOMRect;
}

function mount(): {
	toc: HTMLElement;
	body: HTMLElement;
	targets: HTMLElement[];
	float: HTMLElement;
	toggle: HTMLElement;
	current: HTMLElement;
	panel: HTMLElement;
} {
	document.body.innerHTML =
		'<header class="site-header"></header>' +
		'<article><div class="entry-content">' +
		'<nav class="aftoc"><div class="aftoc__item is-h2"><a href="#one">One</a></div><a href="#two">Two</a></nav>' +
		'</div></article>' +
		'<h2 id="one"></h2><h2 id="two"></h2>' +
		'<nav class="aftoc-float">' +
		'<button class="aftoc-float__toggle" aria-expanded="true"></button>' +
		'<span class="aftoc-float__current"></span>' +
		'<div class="aftoc-float__panel">' +
		'<div class="is-h2"><a href="#one"><span class="aftoc__label">One</span></a></div>' +
		'<a href="#two"><span class="aftoc__label">Two</span></a>' +
		'</div></nav>';

	const toc = document.querySelector< HTMLElement >( '.aftoc' );
	const body = document.querySelector< HTMLElement >( '.entry-content' );
	const float = document.querySelector< HTMLElement >( '.aftoc-float' );
	const toggle = document.querySelector< HTMLElement >(
		'.aftoc-float__toggle'
	);
	const current = document.querySelector< HTMLElement >(
		'.aftoc-float__current'
	);
	const panel = document.querySelector< HTMLElement >(
		'.aftoc-float__panel'
	);
	const targets = [
		document.getElementById( 'one' ),
		document.getElementById( 'two' ),
	];
	if (
		! toc ||
		! body ||
		! float ||
		! toggle ||
		! current ||
		! panel ||
		! targets[ 0 ] ||
		! targets[ 1 ]
	) {
		throw new Error( 'fixture did not mount' );
	}
	return {
		toc,
		body,
		targets: [ targets[ 0 ], targets[ 1 ] ],
		float,
		toggle,
		current,
		panel,
	};
}

describe( 'readingOffset', () => {
	beforeEach( () => {
		document.body.innerHTML = '';
	} );

	it( 'is 24px when the page has no header', () => {
		expect( readingOffset() ).toBe( 24 );
	} );

	it( 'clears the header bottom plus 24px', () => {
		document.body.innerHTML = '<header class="site-header"></header>';
		const header = document.querySelector( '.site-header' );
		if ( ! header ) {
			throw new Error( 'missing header' );
		}
		box( header, 0, 48 );
		expect( readingOffset() ).toBe( 72 );
	} );
} );

describe( 'updateScrollSpy', () => {
	beforeEach( () => {
		Object.defineProperty( window, 'innerHeight', {
			configurable: true,
			value: 800,
		} );
		Object.defineProperty( window, 'scrollY', {
			configurable: true,
			value: 0,
		} );
		Object.defineProperty( document.documentElement, 'scrollHeight', {
			configurable: true,
			value: 2000,
		} );
	} );

	it( 'shows the floating copy and marks the heading on the reading line', () => {
		const view = mount();
		const header = document.querySelector( '.site-header' );
		if ( ! header ) {
			throw new Error( 'missing header' );
		}
		box( header, -20, -4 );
		box( view.toc, -200, -40 );
		box( view.body, -200, 900 );
		box( view.targets[ 0 ], 20, 40 );
		box( view.targets[ 1 ], 500, 520 );
		box( view.panel, 0, 400 );

		const state: ScrollState = { activeId: null };
		updateScrollSpy(
			state,
			view.toc,
			view.body,
			view.targets,
			view.float,
			view.toggle,
			view.current,
			view.panel
		);

		expect( view.float.classList.contains( 'is-shown' ) ).toBe( true );
		expect( state.activeId ).toBe( 'one' );
		expect(
			document
				.querySelector( '.aftoc a[href="#one"]' )
				?.classList.contains( 'is-active' )
		).toBe( true );
		expect(
			view.panel
				.querySelector( 'a[href="#one"]' )
				?.getAttribute( 'aria-current' )
		).toBe( 'location' );
		expect( view.current.textContent ).toBe( 'One' );
		expect(
			document
				.querySelector( '.aftoc__item.is-h2' )
				?.classList.contains( 'has-active' )
		).toBe( true );
	} );

	it( 'hides the copy and closes the panel while the card is still in view', () => {
		const view = mount();
		const header = document.querySelector( '.site-header' );
		if ( ! header ) {
			throw new Error( 'missing header' );
		}
		box( header, 0, 10 );
		box( view.toc, 80, 200 );
		box( view.body, 80, 900 );
		box( view.targets[ 0 ], 220, 240 );
		box( view.targets[ 1 ], 500, 520 );
		view.float.classList.add( 'is-open', 'is-shown' );

		updateScrollSpy(
			{ activeId: null },
			view.toc,
			view.body,
			view.targets,
			view.float,
			view.toggle,
			view.current,
			view.panel
		);

		expect( view.float.classList.contains( 'is-shown' ) ).toBe( false );
		expect( view.float.classList.contains( 'is-open' ) ).toBe( false );
		expect( view.toggle.getAttribute( 'aria-expanded' ) ).toBe( 'false' );
	} );

	it( 'leaves the highlight alone when the active section has not changed', () => {
		const view = mount();
		const header = document.querySelector( '.site-header' );
		if ( ! header ) {
			throw new Error( 'missing header' );
		}
		box( header, -20, -4 );
		box( view.toc, -200, -40 );
		box( view.body, -200, 900 );
		box( view.targets[ 0 ], 20, 40 );
		box( view.targets[ 1 ], 500, 520 );
		box( view.panel, 0, 400 );
		const state: ScrollState = { activeId: 'one' };
		const link = document.querySelector( '.aftoc a[href="#one"]' );
		if ( ! link ) {
			throw new Error( 'missing link' );
		}

		updateScrollSpy(
			state,
			view.toc,
			view.body,
			view.targets,
			view.float,
			view.toggle,
			view.current,
			view.panel
		);

		expect( link.classList.contains( 'is-active' ) ).toBe( false );
		expect( state.activeId ).toBe( 'one' );
	} );
} );
