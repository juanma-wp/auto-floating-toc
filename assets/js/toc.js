/**
 * Auto Floating TOC front-end.
 * - Clones the in-content TOC into a floating copy once the card has scrolled away:
 *   a column beside the text when the viewport has room (and nothing is in the way),
 *   otherwise a corner button that opens a panel.
 * - Marks the section being read in both copies.
 */
( function () {
	'use strict';

	const toc = document.querySelector( '.aftoc' );
	if ( ! toc ) {
		return;
	}

	const body =
		toc.closest( '.wp-block-post-content, .entry-content, .post-body, article' ) ||
		toc.parentElement;
	if ( ! body ) {
		return;
	}

	const label = toc.dataset.label || '';
	const links = Array.from( toc.querySelectorAll( 'a[href^="#"]' ) );
	const targets = links
		.map( function ( a ) {
			const id = decodeURIComponent( ( a.getAttribute( 'href' ) || '' ).slice( 1 ) );
			return id ? document.getElementById( id ) : null;
		} )
		.filter( Boolean );
	if ( ! targets.length ) {
		return;
	}

	const enableFloat = toc.dataset.floating !== 'false';
	let float = null;
	let toggle = null;
	let current = null;
	let panel = null;
	let layout = null;

	if ( enableFloat ) {
		float = document.createElement( 'nav' );
		float.className = 'aftoc-float';
		if ( label ) {
			float.setAttribute( 'aria-label', label );
		}
		float.innerHTML =
			'<button type="button" class="aftoc-float__toggle" aria-expanded="false" aria-controls="aftoc-panel">' +
			'<span class="aftoc-float__kicker"></span><span class="aftoc-float__current"></span></button>' +
			'<div class="aftoc-float__panel" id="aftoc-panel"><p class="aftoc__title"></p></div>';
		const kicker = float.querySelector( '.aftoc-float__kicker' );
		const title = float.querySelector( '.aftoc__title' );
		if ( kicker ) {
			kicker.textContent = label;
		}
		if ( title ) {
			title.textContent = label;
		}
		panel = float.querySelector( '.aftoc-float__panel' );
		const list = toc.querySelector( '.aftoc__list' );
		if ( panel && list ) {
			panel.appendChild( list.cloneNode( true ) );
		}
		// Next to the content (not inside it) so layout rules of the content area do not apply.
		body.insertAdjacentElement( 'afterend', float );

		toggle = float.querySelector( '.aftoc-float__toggle' );
		current = float.querySelector( '.aftoc-float__current' );

		const setOpen = function ( open ) {
			float.classList.toggle( 'is-open', open );
			if ( toggle ) {
				toggle.setAttribute( 'aria-expanded', String( open ) );
			}
		};

		if ( toggle ) {
			toggle.addEventListener( 'click', function () {
				setOpen( ! float.classList.contains( 'is-open' ) );
			} );
		}
		if ( panel ) {
			panel.addEventListener( 'click', function ( e ) {
				if ( e.target.closest( 'a' ) ) {
					setOpen( false );
				}
			} );
		}
		document.addEventListener( 'keydown', function ( e ) {
			if ( 'Escape' === e.key && float.classList.contains( 'is-open' ) ) {
				setOpen( false );
				if ( toggle ) {
					toggle.focus();
				}
			}
		} );
		document.addEventListener( 'click', function ( e ) {
			if ( float.classList.contains( 'is-open' ) && ! float.contains( e.target ) ) {
				setOpen( false );
			}
		} );

		// Inherit the page colours for the floating panel unless a stylesheet sets them.
		const floatStyle = window.getComputedStyle( float );
		if ( ! floatStyle.getPropertyValue( '--aftoc-float-bg' ).trim() ) {
			// First opaque background behind the card (translucent ones would let the text show through).
			let bg = '';
			for ( let el = toc.parentElement; el; el = el.parentElement ) {
				const c = window.getComputedStyle( el ).backgroundColor;
				const m = c.match( /(?:,|\/)\s*([\d.]+)\s*\)$/ );
				if ( c && 'transparent' !== c && ( ! m || parseFloat( m[ 1 ] ) >= 0.95 ) ) {
					bg = c;
					break;
				}
			}
			if ( bg ) {
				float.style.setProperty( '--aftoc-float-bg', bg );
			}
		}
		if ( ! floatStyle.getPropertyValue( '--aftoc-float-fg' ).trim() ) {
			float.style.setProperty( '--aftoc-float-fg', window.getComputedStyle( toc ).color );
		}

		// Column beside the text when there is room, else the corner button.
		layout = function () {
			let column = 'corner' !== toc.dataset.layout;
			let left = 0;
			let width = 0;
			if ( column ) {
				const gap = 36;
				const edge = 24;
				const view = document.documentElement.clientWidth;
				left = toc.getBoundingClientRect().right + gap;
				width = Math.min( 288, view - left - edge );
				column = width >= 208;
			}
			if ( column ) {
				// Something else (a sidebar, say) sits where the column would go: use the corner.
				const hit = document.elementFromPoint( left + 8, window.innerHeight / 2 );
				if ( hit && hit !== document.documentElement && hit !== document.body && ! hit.contains( toc ) ) {
					column = false;
				}
			}
			float.classList.toggle( 'is-column', column );
			if ( column ) {
				float.style.left = Math.round( left ) + 'px';
				float.style.width = Math.round( width ) + 'px';
			} else {
				float.style.removeProperty( 'left' );
				float.style.removeProperty( 'width' );
			}
		};
	}

	const allLinks = Array.from(
		document.querySelectorAll( '.aftoc a[href^="#"], .aftoc-float a[href^="#"]' )
	);

	const offset = function () {
		const header = document.querySelector(
			'.site-header, header.wp-block-template-part, .wp-site-blocks > header, #masthead, header[role="banner"]'
		);
		return Math.max( 0, header ? header.getBoundingClientRect().bottom : 0 ) + 24;
	};

	let active = null;
	const update = function () {
		const top = offset();

		if ( float ) {
			const shown =
				toc.getBoundingClientRect().bottom < top &&
				body.getBoundingClientRect().bottom > top + 160;
			float.classList.toggle( 'is-shown', shown );
			if ( ! shown ) {
				float.classList.remove( 'is-open' );
				if ( toggle ) {
					toggle.setAttribute( 'aria-expanded', 'false' );
				}
			}
		}

		let index = -1;
		targets.forEach( function ( el, i ) {
			if ( el.getBoundingClientRect().top <= top + 8 ) {
				index = i;
			}
		} );
		const atBottom =
			window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
		if (
			atBottom &&
			targets[ targets.length - 1 ].getBoundingClientRect().top < window.innerHeight
		) {
			index = targets.length - 1;
		}
		const id = index >= 0 ? targets[ index ].id : null;
		if ( id === active ) {
			return;
		}
		active = id;

		allLinks.forEach( function ( a ) {
			const on = null !== id && a.getAttribute( 'href' ) === '#' + id;
			a.classList.toggle( 'is-active', on );
			if ( on ) {
				a.setAttribute( 'aria-current', 'location' );
			} else {
				a.removeAttribute( 'aria-current' );
			}
		} );

		document.querySelectorAll( '.aftoc__item.is-h2, .aftoc-float .is-h2' ).forEach( function ( li ) {
			li.classList.toggle( 'has-active', null !== id && !! li.querySelector( 'a.is-active' ) );
		} );

		if ( current && panel ) {
			const activeFloat = panel.querySelector( 'a.is-active' );
			const labelEl = activeFloat ? activeFloat.querySelector( '.aftoc__label' ) : null;
			current.textContent = labelEl ? labelEl.textContent : '';

			if ( activeFloat ) {
				const p = panel.getBoundingClientRect();
				const r = activeFloat.getBoundingClientRect();
				if ( r.top < p.top + 40 || r.bottom > p.bottom - 16 ) {
					panel.scrollTop += r.top - p.top - p.height / 3;
				}
			}
		}
	};

	let ticking = false;
	const onScroll = function () {
		if ( ! ticking ) {
			ticking = true;
			window.requestAnimationFrame( function () {
				ticking = false;
				update();
			} );
		}
	};
	window.addEventListener( 'scroll', onScroll, { passive: true } );
	window.addEventListener( 'resize', function () {
		if ( layout ) {
			layout();
		}
		onScroll();
	} );
	if ( layout ) {
		layout();
		window.addEventListener( 'load', layout );
	}
	update();
} )();
