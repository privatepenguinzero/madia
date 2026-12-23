// App version: the one number to raise at every release. The build names the offline cache after it
// (so a new version replaces the offline copy), the menu shows it.
// __BUILD_DATE__ is filled in by scripts/build.mjs.
export const VERSION = { v: '4.0.0', date: typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : '' };
