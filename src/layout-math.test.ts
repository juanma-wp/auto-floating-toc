/**
 * Pure layout decisions: column versus corner button, the reading line,
 * which section is active, and what counts as painted or in the way.
 */

import { describe, expect, it } from '@jest/globals';
import {
	activeSectionIndex,
	decideColumn,
	headerOffset,
	isOnScreen,
	obstacleFoundAtPoint,
	paintedRightFromChildren,
	shouldShowFloat,
	stylePaintsBox,
	type ClientRectLike,
	type ObstacleHit,
	type PaintedChild,
	type StyleSnapshot,
} from './layout-math';

function style( overrides: Partial< StyleSnapshot > ): StyleSnapshot {
	return {
		tagName: 'DIV',
		backgroundColor: 'rgba(0, 0, 0, 0)',
		backgroundImage: 'none',
		borderTopWidth: '0px',
		borderRightWidth: '0px',
		borderBottomWidth: '0px',
		borderLeftWidth: '0px',
		borderTopStyle: 'none',
		borderRightStyle: 'none',
		borderBottomStyle: 'none',
		borderLeftStyle: 'none',
		boxShadow: 'none',
		...overrides,
	};
}

function hit( overrides: Partial< ObstacleHit > ): ObstacleHit {
	return {
		skip: false,
		inArticle: false,
		transparentArticleWrapper: false,
		hidden: false,
		paintedRight: 0,
		...overrides,
	};
}

function rect( overrides: Partial< ClientRectLike > ): ClientRectLike {
	return {
		top: 0,
		right: 10,
		bottom: 10,
		left: 0,
		width: 10,
		height: 10,
		...overrides,
	};
}

describe( 'isOnScreen', () => {
	it( 'requires a box that intersects the viewport', () => {
		expect( isOnScreen( rect( {} ), 800 ) ).toBe( true );
		expect( isOnScreen( rect( { width: 0 } ), 800 ) ).toBe( false );
		expect( isOnScreen( rect( { top: 800 } ), 800 ) ).toBe( false );
		expect( isOnScreen( rect( { bottom: 0 } ), 800 ) ).toBe( false );
	} );
} );

describe( 'decideColumn', () => {
	it( 'keeps the corner button when the layout is forced', () => {
		expect( decideColumn( false, 1920, 800, 0 ) ).toEqual( {
			column: false,
			left: 0,
			width: 0,
		} );
	} );

	it( 'places a column to the right of the content on a wide viewport', () => {
		expect( decideColumn( true, 1920, 800, 0 ) ).toEqual( {
			column: true,
			left: 836,
			width: 288,
		} );
	} );

	it( 'uses the corner button when the column would be under 208px', () => {
		expect( decideColumn( true, 390, 360, 0 ).column ).toBe( false );
	} );

	it( 'accepts a column that is exactly the minimum width', () => {
		expect( decideColumn( true, 1068, 800, 0 ) ).toEqual( {
			column: true,
			left: 836,
			width: 208,
		} );
	} );

	it( 'rejects a column one pixel under the minimum', () => {
		expect( decideColumn( true, 1067, 800, 0 ).column ).toBe( false );
	} );

	it( 'does not shift the column when the obstacle edge is 0', () => {
		const placed = decideColumn( true, 1920, 800, 0 );
		expect( placed.left ).toBe( 836 );
	} );

	it( 'moves the column to the right of an obstacle', () => {
		expect( decideColumn( true, 1920, 700, 1100 ) ).toEqual( {
			column: true,
			left: 1136,
			width: 288,
		} );
	} );

	it( 'falls back to the corner button when the obstacle leaves no room', () => {
		expect( decideColumn( true, 1440, 400, 1200 ).column ).toBe( false );
	} );
} );

describe( 'headerOffset', () => {
	it( 'is 24px when there is no header', () => {
		expect( headerOffset( null ) ).toBe( 24 );
	} );

	it( 'adds 24px below a header that is still on screen', () => {
		expect( headerOffset( 40 ) ).toBe( 64 );
	} );

	it( 'ignores a header that has scrolled above the viewport', () => {
		expect( headerOffset( -10 ) ).toBe( 24 );
		expect( headerOffset( 0 ) ).toBe( 24 );
	} );
} );

describe( 'shouldShowFloat', () => {
	it( 'shows the copy after the card has passed and before the content ends', () => {
		expect( shouldShowFloat( 10, 400, 24 ) ).toBe( true );
	} );

	it( 'hides the copy while the in-content card is still on the reading line', () => {
		expect( shouldShowFloat( 24, 400, 24 ) ).toBe( false );
	} );

	it( 'hides the copy near the end of the content', () => {
		expect( shouldShowFloat( 0, 184, 24 ) ).toBe( false );
		expect( shouldShowFloat( 0, 185, 24 ) ).toBe( true );
	} );
} );

describe( 'activeSectionIndex', () => {
	const tops = [ 100, 400, 800 ];

	it( 'is -1 before the first heading reaches the reading line', () => {
		expect( activeSectionIndex( tops, 24, false, 800, 900 ) ).toBe( -1 );
	} );

	it( 'selects the last heading at or above the reading line, plus 8px', () => {
		expect( activeSectionIndex( tops, 92, false, 800, 900 ) ).toBe( 0 );
		expect( activeSectionIndex( tops, 400, false, 800, 900 ) ).toBe( 1 );
	} );

	it( 'selects the last heading when the document is scrolled to the end', () => {
		expect( activeSectionIndex( tops, 24, true, 700, 900 ) ).toBe( 2 );
	} );

	it( 'does not force the last heading when it is still below the fold', () => {
		expect( activeSectionIndex( tops, 24, true, 900, 900 ) ).toBe( -1 );
	} );

	it( 'stays at -1 for an empty list', () => {
		expect( activeSectionIndex( [], 24, true, 0, 900 ) ).toBe( -1 );
	} );
} );

describe( 'stylePaintsBox', () => {
	it( 'treats replaced elements as painted', () => {
		expect( stylePaintsBox( style( { tagName: 'img' } ) ) ).toBe( true );
		expect( stylePaintsBox( style( { tagName: 'PRE' } ) ) ).toBe( true );
	} );

	it( 'ignores a transparent box with no border or shadow', () => {
		expect( stylePaintsBox( style( {} ) ) ).toBe( false );
		expect(
			stylePaintsBox( style( { backgroundColor: 'transparent' } ) )
		).toBe( false );
	} );

	it( 'ignores a background whose alpha is 0.05 or less', () => {
		expect(
			stylePaintsBox(
				style( { backgroundColor: 'rgba(0, 0, 0, 0.05)' } )
			)
		).toBe( false );
	} );

	it( 'counts a background whose alpha is above 0.05', () => {
		expect(
			stylePaintsBox(
				style( { backgroundColor: 'rgba(0, 0, 0, 0.06)' } )
			)
		).toBe( true );
	} );

	it( 'can read the blue channel of rgb() as the alpha group', () => {
		expect(
			stylePaintsBox( style( { backgroundColor: 'rgb(10, 20, 0)' } ) )
		).toBe( false );
		expect(
			stylePaintsBox( style( { backgroundColor: 'rgb(10, 20, 1)' } ) )
		).toBe( true );
	} );

	it( 'counts a background image, a real border, or a shadow', () => {
		expect(
			stylePaintsBox( style( { backgroundImage: 'url(photo.jpg)' } ) )
		).toBe( true );
		expect(
			stylePaintsBox(
				style( {
					borderTopWidth: '1px',
					borderTopStyle: 'solid',
				} )
			)
		).toBe( true );
		expect(
			stylePaintsBox( style( { boxShadow: '0 1px 2px rgb(0, 0, 0)' } ) )
		).toBe( true );
	} );
} );

describe( 'paintedRightFromChildren', () => {
	const children: PaintedChild[] = [
		{ kind: 'element', skip: true, onScreen: true, right: 900 },
		{ kind: 'element', skip: false, onScreen: false, right: 900 },
		{ kind: 'element', skip: false, onScreen: true, right: 640 },
		{ kind: 'text', right: 700 },
	];

	it( 'uses the border box when the element itself paints', () => {
		expect( paintedRightFromChildren( 100, true, 480, children ) ).toBe(
			480
		);
	} );

	it( 'uses on-screen children and text, and skips the floating copy', () => {
		expect( paintedRightFromChildren( 100, false, 480, children ) ).toBe(
			700
		);
	} );

	it( 'stays at the left edge when nothing inside paints further right', () => {
		expect( paintedRightFromChildren( 120, false, 400, [] ) ).toBe( 120 );
	} );
} );

describe( 'obstacleFoundAtPoint', () => {
	it( 'skips the document, the floating copy, and transparent wrappers', () => {
		const found = obstacleFoundAtPoint(
			[
				hit( { skip: true, paintedRight: 1400 } ),
				hit( { transparentArticleWrapper: true, paintedRight: 1400 } ),
				hit( { hidden: true, paintedRight: 1400 } ),
				hit( { paintedRight: 1280 } ),
				hit( { paintedRight: 1500 } ),
			],
			1200,
			0
		);
		expect( found ).toBe( 1280 );
	} );

	it( 'stops at the article without moving the edge', () => {
		expect(
			obstacleFoundAtPoint(
				[
					hit( { inArticle: true, paintedRight: 900 } ),
					hit( { paintedRight: 1400 } ),
				],
				800,
				40
			)
		).toBe( 40 );
	} );

	it( 'ignores a painted edge that does not reach the sample x', () => {
		expect(
			obstacleFoundAtPoint( [ hit( { paintedRight: 100 } ) ], 200, 0 )
		).toBe( 0 );
	} );
} );
