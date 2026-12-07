#!/usr/bin/env node
/**
 * Add the WordPress direct-access guard to the generated asset file.
 * wp-scripts writes `<?php return array( ... );`. Plugin Check allows that
 * shape, and the guard keeps a direct request from printing the array.
 * The build is deterministic: running this twice leaves the file unchanged.
 */
'use strict';

const fs = require( 'fs' );
const path = require( 'path' );

const file = path.join( __dirname, '..', 'assets', 'js', 'toc.asset.php' );
const source = fs.readFileSync( file, 'utf8' );

if ( source.includes( "defined( 'ABSPATH' )" ) ) {
	process.exit( 0 );
}

const body = source.replace( /^<\?php\s*/, '' );
const stamped =
	'<?php\n' +
	'/**\n' +
	' * Generated dependencies and version for the TOC script.\n' +
	' *\n' +
	' * @package Auto_Floating_TOC\n' +
	' */\n' +
	'\n' +
	"if ( ! defined( 'ABSPATH' ) ) {\n" +
	'\texit;\n' +
	'}\n' +
	'\n' +
	body;

fs.writeFileSync( file, stamped );
