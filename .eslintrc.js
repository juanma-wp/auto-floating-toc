/**
 * ESLint for the TypeScript front end.
 * The recommended WordPress ruleset turns on TypeScript parsing when
 * `typescript` is installed, and Prettier when `prettier` resolves.
 */
module.exports = {
	root: true,
	extends: [ 'plugin:@wordpress/eslint-plugin/recommended' ],
};
