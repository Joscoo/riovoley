'use strict';
// Audit-process-only workaround for test-exclude 6's Windows minimatch boundary.
// Does not alter application code, test expectations, installed packages or source files.
const path = require('node:path');
function outsideWindowsDirectory(directory, filename) {
  const relative = path.win32.relative(path.win32.resolve(directory), path.win32.resolve(directory, filename));
  return relative === '..' || relative.startsWith('..\\') || path.win32.isAbsolute(relative);
}
if (process.platform === 'win32') {
  const modulePath = require.resolve('test-exclude/is-outside-dir-win32');
  require(modulePath);
  require.cache[modulePath].exports = outsideWindowsDirectory;
}
module.exports = { outsideWindowsDirectory };
