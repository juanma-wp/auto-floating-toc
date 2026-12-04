/**
 * Marks the section being read in the in-content TOC and the floating copy.
 */

import {
	activeSectionIndex,
	headerOffset,
	shouldShowFloat,
} from './layout-math';

const HEADER_SELECTOR =
	'.site-header, header.wp-block-template-part, .wp-site-blocks > header, #masthead, header[role="banner"]';

/**
 * Reading line: header bottom when the header is still in view, plus 24px.
 */
export function readingOffset(): number {
	const header = document.querySelector( HEADER_SELECTOR );
	const bottom = header ? header.getBoundingClientRect().bottom : null;
	return headerOffset( bottom );
}

export interface ScrollState {
	activeId: string | null;
}

/**
 * Show or hide the floating copy and move the active-section highlight.
 *
 * @param state   Last highlighted id. Updated in place.
 * @param toc     In-content TOC.
 * @param body    Content area.
 * @param targets Heading elements, in list order.
 * @param float   Floating nav, if enabled.
 * @param toggle  Corner button, if present.
 * @param current Label inside the corner button.
 * @param panel   Floating panel.
 */
export function updateScrollSpy(
	state: ScrollState,
	toc: HTMLElement,
	body: Element,
	targets: readonly HTMLElement[],
	float: HTMLElement | null,
	toggle: HTMLElement | null,
	current: HTMLElement | null,
	panel: HTMLElement | null
): void {
	const top = readingOffset();

	if ( float ) {
		const shown = shouldShowFloat(
			toc.getBoundingClientRect().bottom,
			body.getBoundingClientRect().bottom,
			top
		);
		float.classList.toggle( 'is-shown', shown );
		if ( ! shown ) {
			float.classList.remove( 'is-open' );
			if ( toggle ) {
				toggle.setAttribute( 'aria-expanded', 'false' );
			}
		}
	}

	const tops = targets.map( ( el ) => el.getBoundingClientRect().top );
	const last = targets[ targets.length - 1 ];
	const atBottom =
		window.innerHeight + window.scrollY >=
		document.documentElement.scrollHeight - 4;
	const index = activeSectionIndex(
		tops,
		top,
		atBottom,
		last ? last.getBoundingClientRect().top : 0,
		window.innerHeight
	);
	const id = index >= 0 ? targets[ index ].id : null;
	if ( id === state.activeId ) {
		return;
	}
	state.activeId = id;

	const allLinks = Array.from(
		document.querySelectorAll< HTMLAnchorElement >(
			'.aftoc a[href^="#"], .aftoc-float a[href^="#"]'
		)
	);
	allLinks.forEach( ( anchor ) => {
		const on = id !== null && anchor.getAttribute( 'href' ) === '#' + id;
		anchor.classList.toggle( 'is-active', on );
		if ( on ) {
			anchor.setAttribute( 'aria-current', 'location' );
		} else {
			anchor.removeAttribute( 'aria-current' );
		}
	} );

	document
		.querySelectorAll( '.aftoc__item.is-h2, .aftoc-float .is-h2' )
		.forEach( ( item ) => {
			item.classList.toggle(
				'has-active',
				id !== null && !! item.querySelector( 'a.is-active' )
			);
		} );

	if ( current && panel ) {
		const activeFloat = panel.querySelector( 'a.is-active' );
		const labelEl = activeFloat
			? activeFloat.querySelector( '.aftoc__label' )
			: null;
		current.textContent = labelEl ? labelEl.textContent : '';

		if ( activeFloat ) {
			const panelRect = panel.getBoundingClientRect();
			const linkRect = activeFloat.getBoundingClientRect();
			if (
				linkRect.top < panelRect.top + 40 ||
				linkRect.bottom > panelRect.bottom - 16
			) {
				panel.scrollTop +=
					linkRect.top - panelRect.top - panelRect.height / 3;
			}
		}
	}
}
