/**
 * Build src/toc.ts into the shipped assets/js/toc.js bundle.
 * Output stays in assets/js so a git checkout and the release zip work
 * without running npm. The packaging directory build/ is unrelated.
 */

const path = require( 'path' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

module.exports = {
	...defaultConfig,
	entry: {
		toc: path.resolve( __dirname, 'src', 'toc.ts' ),
	},
	output: {
		...defaultConfig.output,
		path: path.resolve( __dirname, 'assets', 'js' ),
		filename: '[name].js',
		clean: false,
	},
};
