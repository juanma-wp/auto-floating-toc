/**
 * Corner-button panel: open, close, Escape, and click-away.
 */

export interface FloatChrome {
	nav: HTMLElement;
	toggle: HTMLElement | null;
	panel: HTMLElement | null;
	current: HTMLElement | null;
}

/**
 * Build the floating nav and insert it after the content area.
 *
 * @param body  Content area.
 * @param toc   In-content TOC, cloned into the panel.
 * @param label Accessible name and kicker text.
 */
export function mountFloat(
	body: Element,
	toc: HTMLElement,
	label: string
): FloatChrome {
	const nav = document.createElement( 'nav' );
	nav.className = 'aftoc-float';
	if ( label ) {
		nav.setAttribute( 'aria-label', label );
	}
	nav.innerHTML =
		'<button type="button" class="aftoc-float__toggle" aria-expanded="false" aria-controls="aftoc-panel">' +
		'<span class="aftoc-float__kicker"></span><span class="aftoc-float__current"></span></button>' +
		'<div class="aftoc-float__panel" id="aftoc-panel"><p class="aftoc__title"></p></div>';
	const kicker = nav.querySelector( '.aftoc-float__kicker' );
	const title = nav.querySelector( '.aftoc__title' );
	if ( kicker ) {
		kicker.textContent = label;
	}
	if ( title ) {
		title.textContent = label;
	}
	const panel = nav.querySelector< HTMLElement >( '.aftoc-float__panel' );
	const list = toc.querySelector( '.aftoc__list' );
	if ( panel && list ) {
		panel.appendChild( list.cloneNode( true ) );
	}
	body.insertAdjacentElement( 'afterend', nav );

	const toggle = nav.querySelector< HTMLElement >( '.aftoc-float__toggle' );
	const current = nav.querySelector< HTMLElement >( '.aftoc-float__current' );

	const setOpen = ( open: boolean ): void => {
		nav.classList.toggle( 'is-open', open );
		if ( toggle ) {
			toggle.setAttribute( 'aria-expanded', String( open ) );
		}
	};

	if ( toggle ) {
		toggle.addEventListener( 'click', () => {
			setOpen( ! nav.classList.contains( 'is-open' ) );
		} );
	}
	if ( panel ) {
		panel.addEventListener( 'click', ( event ) => {
			const target = event.target;
			if ( target instanceof Element && target.closest( 'a' ) ) {
				setOpen( false );
			}
		} );
	}
	document.addEventListener( 'keydown', ( event ) => {
		if ( event.key === 'Escape' && nav.classList.contains( 'is-open' ) ) {
			setOpen( false );
			if ( toggle ) {
				toggle.focus();
			}
		}
	} );
	document.addEventListener( 'click', ( event ) => {
		const target = event.target;
		if (
			nav.classList.contains( 'is-open' ) &&
			target instanceof Node &&
			! nav.contains( target )
		) {
			setOpen( false );
		}
	} );

	return { nav, toggle, panel, current };
}

/**
 * Copy an opaque page background and the TOC colour onto the floating panel
 * unless a stylesheet already set the custom properties.
 *
 * @param nav Floating nav.
 * @param toc In-content TOC.
 */
export function inheritFloatColors( nav: HTMLElement, toc: HTMLElement ): void {
	const floatStyle = window.getComputedStyle( nav );
	if ( ! floatStyle.getPropertyValue( '--aftoc-float-bg' ).trim() ) {
		let background = '';
		for (
			let el: Element | null = toc.parentElement;
			el;
			el = el.parentElement
		) {
			const color = window.getComputedStyle( el ).backgroundColor;
			const alpha = color.match( /(?:,|\/)\s*([\d.]+)\s*\)$/ );
			if (
				color &&
				color !== 'transparent' &&
				( ! alpha || parseFloat( alpha[ 1 ] ) >= 0.95 )
			) {
				background = color;
				break;
			}
		}
		if ( background ) {
			nav.style.setProperty( '--aftoc-float-bg', background );
		}
	}
	if ( ! floatStyle.getPropertyValue( '--aftoc-float-fg' ).trim() ) {
		nav.style.setProperty(
			'--aftoc-float-fg',
			window.getComputedStyle( toc ).color
		);
	}
}
