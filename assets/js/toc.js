/**
 * Auto Floating TOC front-end.
 * - Clones the in-content TOC into a floating copy once the card has scrolled away.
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

	if ( enableFloat ) {
		float = document.createElement( 'aside' );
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
		body.appendChild( float );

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
	window.addEventListener( 'resize', onScroll );
	update();
} )();
