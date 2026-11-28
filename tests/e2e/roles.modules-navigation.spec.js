const { test, expect } = require('@playwright/test');
const { loginAsRole, openPanelSection } = require('./helpers/adminNavigation');

for (const [role, credential, sections] of [
  ['trainer', 'TRAINER', ['usuarios', 'asistencias', 'tests-fisicos', 'pagos', 'anuncios', 'configuracion']],
  ['student', 'STUDENT', ['anuncios', 'progreso', 'mensualidad', 'asistencias', 'tests-fisicos', 'perfil', 'tienda']],
]) {
  test(`${role}: every module renders without a JavaScript crash`, async ({ page }) => {
    test.skip(!process.env[`E2E_${credential}_EMAIL`] || !process.env[`E2E_${credential}_PASSWORD`], `Credentials required for ${role}`);
    test.setTimeout(120_000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await loginAsRole(page, role);
    for (const section of sections) {
      await test.step(section, async () => {
        await openPanelSection(page, role, section);
        await expect(page.locator(`[data-guide-id="${role}-menu-${section}"]:visible`)).toHaveAttribute('aria-current', 'page');
        await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();
        expect(errors, `JavaScript errors in ${role}/${section}`).toEqual([]);
      });
    }
  });
}

for (const [role, credential, category, detail, heading] of [
  ['admin', 'ADMIN', 'Finanzas', 'Actividad', 'Actividad reciente'],
  ['trainer', 'TRAINER', 'Entrenamiento', 'Clasificación', 'Clasificación por categoría'],
]) {
  test(`${role}: dashboard details and grouped modules stay easy to reach`, async ({ page }) => {
    test.skip(!process.env[`E2E_${credential}_EMAIL`] || !process.env[`E2E_${credential}_PASSWORD`], `Credentials required for ${role}`);
    await loginAsRole(page, role);

    const main = page.getByRole('main');
    const views = main.getByRole('group', { name: 'Vistas del resumen' });
    await expect(views.getByRole('button', { name: 'Resumen' })).toHaveAttribute('aria-pressed', 'true');
    await expect(main.getByRole('heading', { name: heading, exact: true })).toHaveCount(0);
    await views.getByRole('button', { name: 'Categorías' }).click();
    await expect(main.getByRole('heading', { name: 'Atletas por categoría' })).toBeVisible();
    await views.getByRole('button', { name: detail }).click();
    await expect(main.getByRole('heading', { name: heading, exact: true })).toBeVisible();

    await main.getByRole('link', { name: 'Mi cuenta' }).click();
    await expect(page).toHaveURL(/section=configuracion$/);
    await expect(main.getByRole('heading', { name: 'Mi cuenta', level: 1 })).toBeVisible();
    await page.goBack();
    await expect(views).toBeVisible();

    const toggle = page.getByRole('button', { name: 'Abrir secciones del panel' });
    if (await toggle.isVisible()) await toggle.click();
    const group = page.getByRole('group', { name: category, exact: true });
    const module = role === 'admin' ? 'Pagos' : 'Asistencias';
    await group.getByRole('button', { name: module, exact: true }).click();
    const expectedSection = role === 'admin' ? 'pagos' : 'asistencias';
    await expect(page).toHaveURL(new RegExp(`section=${expectedSection}$`));
    await expect(main.getByRole('heading', { name: module, level: 1 })).toBeVisible();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(main.getByRole('heading', { name: module, level: 1 })).toBeVisible();
  });
}

test('student: profile, progress and store shortcuts reach their visible destinations', async ({ page }) => {
  test.skip(!process.env.E2E_STUDENT_EMAIL || !process.env.E2E_STUDENT_PASSWORD, 'Credentials required for student');
  await loginAsRole(page, 'student');

  const navigation = page.getByRole('navigation', { name: 'Navegación principal' });
  const profile = navigation.getByRole('link', { name: 'Mi perfil', exact: true });
  const store = navigation.getByRole('link', { name: 'Tienda', exact: true });
  await expect(profile).toBeInViewport();
  await expect(store).toBeInViewport();
  await profile.click();
  await expect(profile).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'Foto y apodo' })).toBeVisible();

  const options = page.getByRole('navigation', { name: 'Opciones de mi perfil' });
  await options.getByRole('link', { name: 'Avatar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Elige tu avatar' })).toBeVisible();
  await options.getByRole('link', { name: 'Mi cuenta' }).click();
  await expect(page.getByRole('heading', { name: /configuraci[oó]n de perfil/i })).toBeVisible();

  await store.click();
  await expect(store).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'Tienda', exact: true })).toBeVisible();
  const frames = page.getByRole('button', { name: 'Marcos', exact: true });
  await frames.click();
  await expect(frames).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Mis accesorios', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Mis accesorios' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Tienda', exact: true })).toBeVisible();

  const progress = navigation.getByRole('link', { name: 'Mi progreso', exact: true });
  const menuButton = navigation.getByRole('button', { name: 'Abrir menú' });
  const mobileMenu = page.getByRole('list', { name: 'Menú móvil' });
  if (await menuButton.isVisible()) {
    await menuButton.press('Enter');
    await expect(mobileMenu.getByRole('link').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menuButton).toBeFocused();
  }
  if (await progress.isVisible()) {
    await progress.click();
  } else {
    await menuButton.click();
    await mobileMenu.getByRole('link', { name: 'Mi progreso' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Mi progreso', exact: true })).toBeVisible();
  const progressViews = page.getByRole('group', { name: 'Vistas de mi progreso' });

  await progressViews.getByRole('button', { name: 'Mis puntos' }).click();
  await expect(page.getByRole('heading', { name: 'Historial de puntos' })).toBeVisible();
  await progressViews.getByRole('button', { name: 'Retos', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Tu próximo reto' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Historial de puntos' })).toHaveCount(0);
  await progressViews.getByRole('button', { name: 'Logros', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Logros obtenidos' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pistas guardadas' })).toBeHidden();
  await page.getByText('Pistas y secretos', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pistas guardadas' })).toBeVisible();

  if (page.viewportSize().width <= 390) {
    await page.setViewportSize({ width: 320, height: 740 });
    await progressViews.scrollIntoViewIfNeeded();
    await expect(progressViews.getByRole('button', { name: 'Clasificación' })).toBeInViewport({ ratio: 1 });
    expect(await progressViews.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(
      await progressViews.evaluate((element) => element.clientWidth)
    );
  }
  await progressViews.getByRole('button', { name: 'Clasificación' }).click();
  await expect(page.getByRole('heading', { name: 'Clasificación de tu categoría' })).toBeVisible();
});
