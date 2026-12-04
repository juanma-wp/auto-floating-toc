/**
 * DOM measurements for the floating column. Numeric decisions live in layout-math.
 */

import {
	decideColumn,
	isOnScreen,
	obstacleFoundAtPoint,
	paintedRightFromChildren,
	stylePaintsBox,
	type ObstacleHit,
	type PaintedChild,
	type StyleSnapshot,
} from './layout-math';

function styleSnapshot( el: Element ): StyleSnapshot {
	const computed = window.getComputedStyle( el );
	return {
		tagName: el.tagName,
		backgroundColor: computed.backgroundColor,
		backgroundImage: computed.backgroundImage,
		borderTopWidth: computed.borderTopWidth,
		borderRightWidth: computed.borderRightWidth,
		borderBottomWidth: computed.borderBottomWidth,
		borderLeftWidth: computed.borderLeftWidth,
		borderTopStyle: computed.borderTopStyle,
		borderRightStyle: computed.borderRightStyle,
		borderBottomStyle: computed.borderBottomStyle,
		borderLeftStyle: computed.borderLeftStyle,
		boxShadow: computed.boxShadow,
	};
}

function elementPaintsBox( el: Element ): boolean {
	return stylePaintsBox( styleSnapshot( el ) );
}

/**
 * Right edge of what `el` draws.
 *
 * @param el    Element to measure.
 * @param isOwn True for the floating copy and its descendants.
 */
export function paintedRight(
	el: Element,
	isOwn: ( node: Element ) => boolean
): number {
	const rect = el.getBoundingClientRect();
	if ( elementPaintsBox( el ) ) {
		return paintedRightFromChildren( rect.left, true, rect.right, [] );
	}
	const children: PaintedChild[] = [];
	Array.prototype.forEach.call( el.childNodes, ( node: ChildNode ) => {
		if ( node.nodeType === Node.ELEMENT_NODE ) {
			const child = node as Element;
			const skip =
				isOwn( child ) ||
				window.getComputedStyle( child ).display === 'none';
			if ( skip ) {
				children.push( {
					kind: 'element',
					skip: true,
					onScreen: false,
					right: 0,
				} );
				return;
			}
			const childRect = child.getBoundingClientRect();
			const onScreen = isOnScreen( childRect, window.innerHeight );
			children.push( {
				kind: 'element',
				skip: false,
				onScreen,
				right: onScreen ? paintedRight( child, isOwn ) : 0,
			} );
			return;
		}
		if (
			node.nodeType === Node.TEXT_NODE &&
			node.nodeValue &&
			node.nodeValue.trim()
		) {
			const range = document.createRange();
			range.selectNodeContents( node );
			const rects = range.getClientRects();
			if ( ! rects.length ) {
				return;
			}
			let textRight = rects[ 0 ].right;
			for ( let i = 1; i < rects.length; i++ ) {
				textRight = Math.max( textRight, rects[ i ].right );
			}
			children.push( { kind: 'text', right: textRight } );
		}
	} );
	return paintedRightFromChildren( rect.left, false, rect.right, children );
}

function consider(
	el: Element,
	toc: Element,
	isOwn: ( node: Element ) => boolean,
	right: number
): number {
	if ( isOwn( el ) || el.contains( toc ) ) {
		return right;
	}
	const rect = el.getBoundingClientRect();
	if (
		! isOnScreen( rect, window.innerHeight ) ||
		window.getComputedStyle( el ).display === 'none'
	) {
		return right;
	}
	return Math.max( right, paintedRight( el, isOwn ) );
}

/**
 * Right edge of the content the column must clear.
 *
 * @param toc   In-content TOC.
 * @param body  Content area.
 * @param isOwn True for the floating copy and its descendants.
 */
export function contentRight(
	toc: Element,
	body: Element,
	isOwn: ( node: Element ) => boolean
): number {
	let right = toc.getBoundingClientRect().right;
	const article = body.closest( 'article' ) || body;
	Array.prototype.forEach.call( body.children, ( child: Element ) => {
		right = consider( child, toc, isOwn, right );
	} );
	if ( article !== body ) {
		Array.prototype.forEach.call(
			article.children,
			( sibling: Element ) => {
				if ( sibling !== body && ! sibling.contains( body ) ) {
					right = consider( sibling, toc, isOwn, right );
				}
			}
		);
	}
	if ( ! body.contains( toc ) || body === toc ) {
		right = consider( body, toc, isOwn, right );
	} else {
		const rect = body.getBoundingClientRect();
		const columns = Array.prototype.filter.call(
			body.children,
			( child: Element ) => ! isOwn( child )
		) as Element[];
		const fillsWidth = columns.some( ( child ) => {
			return child.getBoundingClientRect().right >= rect.right - 2;
		} );
		if ( fillsWidth && isOnScreen( rect, window.innerHeight ) ) {
			right = Math.max( right, rect.right );
		}
	}
	return right;
}

function hitFromElement(
	hit: Element,
	toc: Element,
	article: Element,
	float: HTMLElement
): ObstacleHit {
	const isOwn = hit === float || float.contains( hit );
	const empty: ObstacleHit = {
		skip: false,
		inArticle: false,
		transparentArticleWrapper: false,
		hidden: false,
		paintedRight: 0,
	};
	if (
		hit === document.documentElement ||
		hit === document.body ||
		isOwn ||
		hit.contains( toc )
	) {
		return { ...empty, skip: true };
	}
	if ( article.contains( hit ) ) {
		return { ...empty, inArticle: true };
	}
	if ( hit.contains( article ) && ! elementPaintsBox( hit ) ) {
		return { ...empty, transparentArticleWrapper: true };
	}
	if ( window.getComputedStyle( hit ).visibility === 'hidden' ) {
		return { ...empty, hidden: true };
	}
	return {
		...empty,
		paintedRight: paintedRight( hit, ( node ) => {
			return node === float || float.contains( node );
		} ),
	};
}

/**
 * Right edge of a sidebar or other obstacle in the column's band, or 0.
 *
 * @param float Floating nav.
 * @param toc   In-content TOC.
 * @param body  Content area.
 * @param left  Proposed column left.
 * @param width Proposed column width.
 */
export function obstacleRight(
	float: HTMLElement,
	toc: Element,
	body: Element,
	left: number,
	width: number
): number {
	let found = 0;
	const x = left + Math.min( 8, width / 2 );
	const step = 32;
	const band = float.getBoundingClientRect();
	const bandTop = Math.max( 0, band.top );
	const bandBottom = Math.min(
		window.innerHeight,
		Math.max( band.bottom, bandTop + 1 )
	);
	const article = body.closest( 'article' ) || body;
	float.style.pointerEvents = 'none';
	try {
		for ( let y = bandTop + step / 2; y < bandBottom; y += step ) {
			const hits = document.elementsFromPoint( x, y ).map( ( hit ) => {
				return hitFromElement( hit, toc, article, float );
			} );
			found = obstacleFoundAtPoint( hits, x, found );
		}
	} finally {
		float.style.removeProperty( 'pointer-events' );
	}
	return found;
}

/**
 * Apply the column or corner placement to the floating nav.
 *
 * @param float Floating nav.
 * @param toc   In-content TOC.
 * @param body  Content area.
 */
export function placeFloat(
	float: HTMLElement,
	toc: HTMLElement,
	body: Element
): void {
	const isOwn = ( node: Element ): boolean => {
		return node === float || float.contains( node );
	};
	const preferColumn = toc.dataset.layout !== 'corner';
	const content = contentRight( toc, body, isOwn );
	const view = document.documentElement.clientWidth;
	const first = decideColumn( preferColumn, view, content, 0 );
	let placement = first;
	if ( first.column ) {
		const obstacle = obstacleRight(
			float,
			toc,
			body,
			first.left,
			first.width
		);
		placement = decideColumn( true, view, content, obstacle );
	}
	float.classList.toggle( 'is-column', placement.column );
	if ( placement.column ) {
		float.style.left = Math.round( placement.left ) + 'px';
		float.style.width = Math.round( placement.width ) + 'px';
	} else {
		float.style.removeProperty( 'left' );
		float.style.removeProperty( 'width' );
	}
}
