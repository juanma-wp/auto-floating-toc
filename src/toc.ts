/**
 * Auto Floating TOC front-end.
 * Clones the in-content TOC into a floating copy once the card has scrolled away:
 * a column beside the text when the viewport has room (and nothing is in the way),
 * otherwise a corner button that opens a panel. Marks the section being read.
 */

import { placeFloat } from './layout-dom';
import { updateScrollSpy, type ScrollState } from './scrollspy';
import { inheritFloatColors, mountFloat } from './toggle';

function boot(): void {
	const toc = document.querySelector< HTMLElement >( '.aftoc' );
	if ( ! toc ) {
		return;
	}

	const body =
		toc.closest(
			'.wp-block-post-content, .entry-content, .post-body, article'
		) || toc.parentElement;
	if ( ! body ) {
		return;
	}

	const label = toc.dataset.label || '';
	const links = Array.from( toc.querySelectorAll( 'a[href^="#"]' ) );
	const targets = links
		.map( ( anchor ) => {
			const id = decodeURIComponent(
				( anchor.getAttribute( 'href' ) || '' ).slice( 1 )
			);
			return id ? document.getElementById( id ) : null;
		} )
		.filter( ( el ): el is HTMLElement => el instanceof HTMLElement );
	if ( ! targets.length ) {
		return;
	}

	const enableFloat = toc.dataset.floating !== 'false';
	let float: HTMLElement | null = null;
	let toggle: HTMLElement | null = null;
	let current: HTMLElement | null = null;
	let panel: HTMLElement | null = null;
	let layout: ( () => void ) | null = null;

	if ( enableFloat ) {
		const chrome = mountFloat( body, toc, label );
		float = chrome.nav;
		toggle = chrome.toggle;
		current = chrome.current;
		panel = chrome.panel;
		inheritFloatColors( float, toc );
		const nav = float;
		layout = () => {
			placeFloat( nav, toc, body );
		};
	}

	const state: ScrollState = { activeId: null };
	let ticking = false;
	const onScroll = (): void => {
		if ( ! ticking ) {
			ticking = true;
			window.requestAnimationFrame( () => {
				ticking = false;
				if ( layout ) {
					layout();
				}
				updateScrollSpy(
					state,
					toc,
					body,
					targets,
					float,
					toggle,
					current,
					panel
				);
			} );
		}
	};
	window.addEventListener( 'scroll', onScroll, { passive: true } );
	window.addEventListener( 'resize', () => {
		if ( layout ) {
			layout();
		}
		onScroll();
	} );
	if ( layout ) {
		layout();
		window.addEventListener( 'load', layout );
	}
	updateScrollSpy( state, toc, body, targets, float, toggle, current, panel );
}

boot();
