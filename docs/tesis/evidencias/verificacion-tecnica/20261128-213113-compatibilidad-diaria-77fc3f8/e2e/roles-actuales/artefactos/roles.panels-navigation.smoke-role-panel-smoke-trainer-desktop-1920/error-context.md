# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: roles.panels-navigation.smoke.spec.js >> role panel smoke: trainer
- Location: tests\e2e\roles.panels-navigation.smoke.spec.js:87:3

# Error details

```
Error: locator.click: Test ended.
Call log:
  - waiting for locator('form button[type="submit"]').first()
    - locator resolved to <button type="submit" class="inline-flex items-center justify-center rounded-lg font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold/80 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 rv-touch-target bg-rv-gold text-rv-dark hover:brightness-105 shadow-rv-gold px-6 py-3 text-base w-full">Ingresar</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action

```

# Test source

```ts
  1   | ﻿const { test, expect } = require('@playwright/test');
  2   | 
  3   | const { dismissPanelGuide } = require('./helpers/adminNavigation');
  4   | 
  5   | const CREDENTIALS = [
  6   |   {
  7   |     name: 'admin',
  8   |     email: process.env.E2E_ADMIN_EMAIL,
  9   |     password: process.env.E2E_ADMIN_PASSWORD,
  10  |     route: '/admin',
  11  |     expected: /resumen del club|gesti[oó]n de usuarios/i,
  12  |   },
  13  |   {
  14  |     name: 'trainer',
  15  |     email: process.env.E2E_TRAINER_EMAIL,
  16  |     password: process.env.E2E_TRAINER_PASSWORD,
  17  |     route: '/entrenador',
  18  |     expected: /resumen de entrenamiento|panel entrenador|anuncios/i,
  19  |   },
  20  |   {
  21  |     name: 'student',
  22  |     email: process.env.E2E_STUDENT_EMAIL,
  23  |     password: process.env.E2E_STUDENT_PASSWORD,
  24  |     route: '/estudiante',
  25  |     expected: /mi panel|anuncios|estado de mensualidad/i,
  26  |   },
  27  | ];
  28  | 
  29  | async function fillFirstVisible(page, locators, value) {
  30  |   for (const locator of locators) {
  31  |     const target = locator.first();
  32  |     if (await target.count()) {
  33  |       await target.fill(value);
  34  |       return;
  35  |     }
  36  |   }
  37  |   throw new Error('No se encontro un input compatible para completar el login.');
  38  | }
  39  | 
  40  | async function expectAnyVisibleText(page, pattern, timeout = 15000) {
  41  |   const deadline = Date.now() + timeout;
  42  | 
  43  |   while (Date.now() < deadline) {
  44  |     const locator = page.getByText(pattern);
  45  |     const count = await locator.count();
  46  |     for (let index = 0; index < count; index += 1) {
  47  |       if (await locator.nth(index).isVisible()) {
  48  |         return;
  49  |       }
  50  |     }
  51  |     await page.waitForTimeout(250);
  52  |   }
  53  | 
  54  |   throw new Error(`No hay coincidencias visibles para: ${pattern}`);
  55  | }
  56  | 
  57  | async function login(page, email, password) {
  58  |   await page.goto('/login', { waitUntil: 'domcontentloaded' });
  59  |   await page.waitForLoadState('load');
  60  |   await expect(page.locator('input[type="email"]')).toBeVisible();
  61  | 
  62  |   await fillFirstVisible(page, [
  63  |     page.getByLabel(/correo electr(o|ó|Ã³)nico/i),
  64  |     page.getByPlaceholder(/correo electr(o|ó|Ã³)nico/i),
  65  |     page.getByLabel(/email/i),
  66  |     page.locator('input[type="email"]'),
  67  |   ], email);
  68  | 
  69  |   await fillFirstVisible(page, [
  70  |     page.getByLabel(/contras(e|é|Ã©)(n|ñ|Ã±)a/i),
  71  |     page.getByPlaceholder(/contras(e|é|Ã©)(n|ñ|Ã±)a/i),
  72  |     page.locator('input[type="password"]'),
  73  |   ], password);
  74  | 
  75  |   const submitButton = page.locator('form button[type="submit"]').first();
  76  |   if (await submitButton.count()) {
> 77  |     await submitButton.click();
      |                        ^ Error: locator.click: Test ended.
  78  |   } else {
  79  |     await page
  80  |       .getByRole('button', { name: /ingresar|iniciar sesi(o|ó|Ã³)n( con supabase)?/i })
  81  |       .first()
  82  |       .click();
  83  |   }
  84  | }
  85  | 
  86  | for (const role of CREDENTIALS) {
  87  |   test(`role panel smoke: ${role.name}`, async ({ page }) => {
  88  |     test.skip(!role.email || !role.password, `Missing credentials for ${role.name}`);
  89  | 
  90  |     await dismissPanelGuide(page, role.name);
  91  |     await login(page, role.email, role.password);
  92  |     await page.waitForURL(new RegExp(`${role.route}|/login`), { timeout: 20000 });
  93  |     await expect(page).toHaveURL(new RegExp(role.route));
  94  | 
  95  |     await expectAnyVisibleText(page, role.expected, 15000);
  96  | 
  97  |     const bell = page.getByRole('button', { name: /notificaciones/i }).first();
  98  |     if (role.name === 'student') {
  99  |       await expect(bell).toHaveCount(0);
  100 |       return;
  101 |     }
  102 |     await expect(bell).toBeVisible({ timeout: 10000 });
  103 |     await bell.click();
  104 |     await expect(page.getByText(/notificaciones/i).first()).toBeVisible({ timeout: 10000 });
  105 |   });
  106 | }
  107 | 
```