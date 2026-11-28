'use strict';

// Isolated layout regression: real Navbar JSX, icons, Tailwind, CSS and logo;
// synthetic student props and service/router stubs, with all network aborted.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { transformSync } = require('@babel/core');
const { chromium } = require('@playwright/test');

const root = path.resolve(__dirname, '../../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const source = read('src/components/Navbar.js');
const widths = [360, 380, 390, 400, 414];

const requireFixture = (id) => {
  if (id === 'react-router-dom') return {
    Link: ({ to, children, ...props }) => React.createElement('a', { href: to, ...props }, children),
    useLocation: () => ({ pathname: '/estudiante', search: '' }),
  };
  if (id.includes('authSessionService')) return { authSessionService: {} };
  if (id.includes('studentNavigation')) return {
    getStudentDestination: () => ({ section: 'anuncios' }),
    studentPath: (section) => `/estudiante?section=${section}`,
  };
  if (id.includes('notifications')) return { NotificationBell: () => null };
  if (id.includes('/lib/cn')) return {
    cn: (...inputs) => require('tailwind-merge').twMerge(require('clsx').clsx(inputs)),
  };
  if (id.includes('/shared/ui')) return {
    iconRegistry: { roles: { entrenador: () => null, administrador: () => null }, users: () => null },
    semanticCatalog: { UI_LABELS: {}, PANEL_LABELS: {} },
    getRoleLabel: (role) => role,
  };
  return require(id);
};

async function main() {
  const code = transformSync(source, {
    presets: [['@babel/preset-env', { targets: { node: 'current' } }], '@babel/preset-react'],
    babelrc: false,
    configFile: false,
  }).code;
  const fixture = { exports: {} };
  new Function('require', 'module', 'exports', code)(requireFixture, fixture, fixture.exports);
  const logo = fs.readFileSync(path.join(root, 'public/images/logoRio-nav.webp'));
  const html = renderToStaticMarkup(React.createElement(fixture.exports.default, {
    user: { id: 'synthetic-navbar-student' }, userProfile: { role: 'estudiante' },
  })).replace('src="/images/logoRio-nav.webp"', `src="data:image/webp;base64,${logo.toString('base64')}"`);
  const tailwindConfig = { ...require(path.join(root, 'tailwind.config.js')), content: [{ raw: source, extension: 'jsx' }] };
  const tailwindCss = (await require('postcss')([require('tailwindcss')(tailwindConfig)]).process(
    '@tailwind base;@tailwind components;@tailwind utilities;', { from: undefined },
  )).css;
  const css = tailwindCss + read('src/styles/design-tokens.css') + read('src/styles/global.css');
  const browser = await chromium.launch({ headless: true });
  const cases = [];
  let abortedRequests = 0;
  try {
    const page = await browser.newPage();
    await page.route('**/*', (route) => { abortedRequests += 1; return route.abort(); });
    for (const width of widths) {
      await page.setViewportSize({ width, height: 740 });
      await page.setContent(`<style>${css}</style>${html}`);
      await page.locator('nav img').evaluate((image) => image.decode());
      const measurement = await page.locator('nav').evaluate((nav) => {
        const box = (element) => {
          const { x, y, width, height, right, bottom } = element.getBoundingClientRect();
          return { x, y, width, height, right, bottom };
        };
        const menu = box(nav.querySelector('button[aria-controls="mobile-navigation"]'));
        const links = [...nav.querySelectorAll('a')].filter((link) => link.getClientRects().length).map((link) => {
          const bounds = box(link);
          const overlapWidth = Math.max(0, Math.min(bounds.right, menu.right) - Math.max(bounds.x, menu.x));
          const overlapHeight = Math.max(0, Math.min(bounds.bottom, menu.bottom) - Math.max(bounds.y, menu.y));
          return { label: link.textContent.trim() || 'logo', ...bounds, overlapWidth, overlapsMenu: overlapWidth > 0.5 && overlapHeight > 0.5 };
        });
        return { menu, links };
      });
      cases.push({ width, height: 740, passed: !measurement.links.some((link) => link.overlapsMenu), ...measurement });
    }
    const passed = cases.filter((item) => item.passed).length;
    console.log(JSON.stringify({
      generatedAt: new Date().toISOString(),
      scope: 'Isolated SSR layout only; synthetic student, all requests aborted, no Auth or database calls',
      node: process.version,
      browser: browser.version(),
      navbarSha256: crypto.createHash('sha256').update(source).digest('hex'),
      abortedRequests,
      executed: cases.length, passed, failed: cases.length - passed, cases,
    }, null, 2));
    process.exitCode = passed === cases.length ? 0 : 1;
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
