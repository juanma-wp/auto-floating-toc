const { defineConfig, devices } = require( '@playwright/test' );

module.exports = defineConfig( {
	testDir: './tests/e2e',
	testMatch: /.*\.spec\.js/,
	timeout: 60_000,
	expect: {
		timeout: 15_000,
		toHaveScreenshot: {
			maxDiffPixelRatio: 0.02,
			animations: 'disabled',
		},
	},
	fullyParallel: false,
	workers: 1,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI
		? [ [ 'github' ], [ 'html', { open: 'never' } ] ]
		: 'list',
	use: {
		baseURL: 'http://127.0.0.1:9400',
		reducedMotion: 'reduce',
		...devices[ 'Desktop Chrome' ],
	},
	webServer: {
		command: 'npm run wp:start',
		url: 'http://127.0.0.1:9400/toc-basics/',
		reuseExistingServer: ! process.env.CI,
		timeout: 600_000,
	},
} );
