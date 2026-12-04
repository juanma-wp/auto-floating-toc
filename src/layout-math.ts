/**
 * Pure layout and scrollspy decisions. The DOM adapters pass measurements in.
 */

export const COLUMN_GAP = 36;
export const COLUMN_EDGE = 24;
export const MIN_COLUMN = 208;
export const MAX_COLUMN = 288;

export interface ClientRectLike {
	top: number;
	right: number;
	bottom: number;
	left: number;
	width: number;
	height: number;
}

export interface StyleSnapshot {
	tagName: string;
	backgroundColor: string;
	backgroundImage: string;
	borderTopWidth: string;
	borderRightWidth: string;
	borderBottomWidth: string;
	borderLeftWidth: string;
	borderTopStyle: string;
	borderRightStyle: string;
	borderBottomStyle: string;
	borderLeftStyle: string;
	boxShadow: string;
}

export interface ColumnPlacement {
	column: boolean;
	left: number;
	width: number;
}

export interface ObstacleHit {
	/** Document element, body, the floating copy, or a container of the TOC. */
	skip: boolean;
	/** The hit is inside the article, already measured as content. */
	inArticle: boolean;
	/** A transparent wrapper around the article (main, for example). */
	transparentArticleWrapper: boolean;
	hidden: boolean;
	paintedRight: number;
}

const BOX_TAGS =
	/^(IMG|SVG|VIDEO|IFRAME|CANVAS|PICTURE|OBJECT|EMBED|TABLE|PRE|HR|INPUT|TEXTAREA|SELECT|BUTTON)$/;

/**
 * Whether a border box intersects the viewport. Matches the front-end helper.
 *
 * @param rect            Border box.
 * @param viewportHeight  window.innerHeight.
 */
export function isOnScreen(
	rect: ClientRectLike,
	viewportHeight: number
): boolean {
	return (
		rect.width > 0 &&
		rect.height > 0 &&
		rect.bottom > 0 &&
		rect.top < viewportHeight
	);
}

/**
 * Header clearance used when choosing the active section: the header's bottom
 * edge when it is still on screen, otherwise 0, plus 24px.
 *
 * @param headerBottom Bottom of the header box, or null when there is no header.
 */
export function headerOffset( headerBottom: number | null ): number {
	return Math.max( 0, headerBottom === null ? 0 : headerBottom ) + 24;
}

/**
 * Whether the floating copy should be visible.
 *
 * @param tocBottom  Bottom of the in-content TOC.
 * @param bodyBottom Bottom of the content area.
 * @param top        Reading line (header offset).
 */
export function shouldShowFloat(
	tocBottom: number,
	bodyBottom: number,
	top: number
): boolean {
	return tocBottom < top && bodyBottom > top + 160;
}

/**
 * Index of the section being read, or -1 before the first heading.
 * The last section wins when the viewport is at the bottom of the document
 * and that heading is anywhere above the fold.
 *
 * @param tops            Viewport top of each target, in order.
 * @param line            Reading line.
 * @param atBottom        True when the document is scrolled to the end.
 * @param lastTop         Viewport top of the last target.
 * @param viewportHeight  window.innerHeight.
 */
export function activeSectionIndex(
	tops: readonly number[],
	line: number,
	atBottom: boolean,
	lastTop: number,
	viewportHeight: number
): number {
	let index = -1;
	tops.forEach( ( top, i ) => {
		if ( top <= line + 8 ) {
			index = i;
		}
	} );
	if ( atBottom && tops.length > 0 && lastTop < viewportHeight ) {
		index = tops.length - 1;
	}
	return index;
}

/**
 * True when the element paints a box (replaced element, or a background, border, or shadow).
 *
 * @param style Computed style snapshot.
 */
export function stylePaintsBox( style: StyleSnapshot ): boolean {
	if ( BOX_TAGS.test( style.tagName.toUpperCase() ) ) {
		return true;
	}
	const background = style.backgroundColor;
	const alpha = background.match( /(?:,|\/)\s*([\d.]+)\s*\)$/ );
	const hasBackground =
		( background &&
			background !== 'transparent' &&
			( ! alpha || parseFloat( alpha[ 1 ] ) > 0.05 ) ) ||
		style.backgroundImage !== 'none';
	const sides: Array< [ string, string ] > = [
		[ style.borderTopWidth, style.borderTopStyle ],
		[ style.borderRightWidth, style.borderRightStyle ],
		[ style.borderBottomWidth, style.borderBottomStyle ],
		[ style.borderLeftWidth, style.borderLeftStyle ],
	];
	const hasBorder = sides.some( ( side ) => {
		return parseFloat( side[ 0 ] ) > 0 && side[ 1 ] !== 'none';
	} );
	return hasBackground || hasBorder || style.boxShadow !== 'none';
}

export interface PaintedChild {
	kind: 'element' | 'text';
	/** Own floating UI, or display:none. Elements only. */
	skip?: boolean;
	onScreen?: boolean;
	/** Precomputed right edge of this child. */
	right: number;
}

/**
 * Right edge of an element: its border box when it paints, otherwise the
 * right edge of the on-screen children and text the caller measured.
 *
 * @param rectLeft  Left of the element's border box.
 * @param paints    Whether the element paints a box.
 * @param rectRight Right of the element's border box.
 * @param children  Direct children, text nodes included only when non-empty.
 */
export function paintedRightFromChildren(
	rectLeft: number,
	paints: boolean,
	rectRight: number,
	children: readonly PaintedChild[]
): number {
	if ( paints ) {
		return rectRight;
	}
	let right = rectLeft;
	children.forEach( ( child ) => {
		if ( child.kind === 'element' ) {
			if ( child.skip || ! child.onScreen ) {
				return;
			}
			right = Math.max( right, child.right );
			return;
		}
		right = Math.max( right, child.right );
	} );
	return right;
}

/**
 * Advance the obstacle edge for one elementsFromPoint sample.
 * The first hit that is not skipped, not an article descendant, and not a
 * transparent article wrapper wins; later hits at this y are ignored.
 *
 * @param hits  Elements at the sample point, front to back.
 * @param x     X coordinate of the sample.
 * @param found Right edge found so far.
 */
export function obstacleFoundAtPoint(
	hits: readonly ObstacleHit[],
	x: number,
	found: number
): number {
	let next = found;
	for ( let i = 0; i < hits.length; i++ ) {
		const hit = hits[ i ];
		if ( hit.skip ) {
			continue;
		}
		if ( hit.inArticle ) {
			break;
		}
		if ( hit.transparentArticleWrapper ) {
			continue;
		}
		if ( hit.hidden ) {
			continue;
		}
		if ( hit.paintedRight >= x ) {
			next = Math.max( next, hit.paintedRight );
		}
		break;
	}
	return next;
}

/**
 * Place the side column to the right of the content, then again to the right
 * of an obstacle, or fall back to the corner button when the column would be
 * narrower than MIN_COLUMN.
 *
 * @param preferColumn  False when data-layout is "corner".
 * @param viewportWidth documentElement.clientWidth.
 * @param contentRight  Right edge of the content.
 * @param obstacleRight Right edge of a sidebar or other obstacle, or 0.
 */
export function decideColumn(
	preferColumn: boolean,
	viewportWidth: number,
	contentRight: number,
	obstacleRight: number
): ColumnPlacement {
	let column = preferColumn;
	let left = 0;
	let width = 0;
	if ( column ) {
		left = contentRight + COLUMN_GAP;
		width = Math.min( MAX_COLUMN, viewportWidth - left - COLUMN_EDGE );
		column = width >= MIN_COLUMN;
	}
	if ( column && obstacleRight ) {
		left = obstacleRight + COLUMN_GAP;
		width = Math.min( MAX_COLUMN, viewportWidth - left - COLUMN_EDGE );
		column = width >= MIN_COLUMN;
	}
	return { column, left, width };
}
