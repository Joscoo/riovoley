# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: roles.modules-navigation.spec.js >> trainer: every module renders without a JavaScript crash
- Location: tests\e2e\roles.modules-navigation.spec.js:8:3

# Error details

```
Error: JavaScript errors in trainer/asistencias

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/127.0.0.1:55321/rest/v1/users?select=*&id=in.%28927b2d4f-733d-4bd6-9677-18fe26244f7d%2C6f1db1c2-0552-4310-b583-55ee736f93c5%2C398767bd-3cb8-4844-bd34-4228f391b132%2C9578fe6e-915f-4cca-9fff-4896a42925af%2C00644550-de5d-4739-88c5-bc26efd8b9fc%2Cd88424a8-42b0-4d12-8eef-00708312e559%2C14f05fbc-ec06-4e21-99e0-971ffb872656%2C66eaa9aa-7bdc-4c77-8d54-41fa03eb275d%2C3130a46f-cb16-4904-a214-a088f3f2cc3c%2Ca545b642-db85-4938-b6ae-c91b46d52e29%2C9786bd21-9bb5-46e8-9498-eebd8e10b109%2C99718d89-5649-473d-ac70-0aa...4c-b52d-644f63933593%2C393da725-f435-42d6-b604-888d39fdae42%2C46b55696-a344-49f0-a617-d4e90a907414%2C54de0b8b-350d-4130-b9ae-0a7ec40cc45d%2C19713713-b878-43fe-a57d-3b57091f27b7%2C61d8598d-efb4-4228-9f3e-cd610fee40b9%2C4a403eeb-d3cb-4944-b28b-362a21b9325c%2Ce8037c75-eca6-4a98-ae8b-01e5af7c1085%2Ce3f727bb-70b8-4a17-879a-a8bd05076660%2C196ffe15-baa2-4714-8f6b-7e515369a288%2C549b0c3b-10f5-4cdd-b0f4-9cc1b0789a8a%2Cea9167e2-bd00-40a9-a336-aa35dce8730b%2C0da9a2a6-f070-4ba2-bb33-f0424ff42ab3%29&order=apellido.asc due to access control checks.",
+   "/127.0.0.1:55321/rest/v1/users?select=*&id=in.%28927b2d4f-733d-4bd6-9677-18fe26244f7d%2C6f1db1c2-0552-4310-b583-55ee736f93c5%2C398767bd-3cb8-4844-bd34-4228f391b132%2C9578fe6e-915f-4cca-9fff-4896a42925af%2C00644550-de5d-4739-88c5-bc26efd8b9fc%2Cd88424a8-42b0-4d12-8eef-00708312e559%2C14f05fbc-ec06-4e21-99e0-971ffb872656%2C66eaa9aa-7bdc-4c77-8d54-41fa03eb275d%2C3130a46f-cb16-4904-a214-a088f3f2cc3c%2Ca545b642-db85-4938-b6ae-c91b46d52e29%2C9786bd21-9bb5-46e8-9498-eebd8e10b109%2C99718d89-5649-473d-ac70-0aa...4c-b52d-644f63933593%2C393da725-f435-42d6-b604-888d39fdae42%2C46b55696-a344-49f0-a617-d4e90a907414%2C54de0b8b-350d-4130-b9ae-0a7ec40cc45d%2C19713713-b878-43fe-a57d-3b57091f27b7%2C61d8598d-efb4-4228-9f3e-cd610fee40b9%2C4a403eeb-d3cb-4944-b28b-362a21b9325c%2Ce8037c75-eca6-4a98-ae8b-01e5af7c1085%2Ce3f727bb-70b8-4a17-879a-a8bd05076660%2C196ffe15-baa2-4714-8f6b-7e515369a288%2C549b0c3b-10f5-4cdd-b0f4-9cc1b0789a8a%2Cea9167e2-bd00-40a9-a336-aa35dce8730b%2C0da9a2a6-f070-4ba2-bb33-f0424ff42ab3%29&order=apellido.asc due to access control checks.",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Saltar al contenido" [ref=e3]:
    - /url: "#main-content"
  - navigation "Navegación principal" [ref=e4]:
    - link "Logo Riovoley" [ref=e5]:
      - /url: /
      - img "Logo Riovoley" [ref=e6]
    - generic [ref=e7]:
      - button "Notificaciones" [ref=e9] [cursor=pointer]:
        - img [ref=e10]
        - generic [ref=e12]: 9+
      - button "Abrir menú" [ref=e13] [cursor=pointer]:
        - img [ref=e14]
  - generic [ref=e17]:
    - button "Abrir secciones del panel" [active] [ref=e18] [cursor=pointer]:
      - img [ref=e19]
      - text: Secciones
    - generic:
      - navigation:
        - generic:
          - button:
            - img
        - generic:
          - generic:
            - img
          - generic:
            - heading [level=3]: Entrenador Pruebas
            - paragraph: Entrenador
        - generic:
          - generic:
            - button:
              - generic:
                - img
              - generic:
                - generic: Resumen
          - group:
            - paragraph: Entrenamiento
            - button:
              - generic:
                - img
              - generic:
                - generic: Atletas
            - button:
              - generic:
                - img
              - generic:
                - generic: Asistencias
            - button:
              - generic:
                - img
              - generic:
                - generic: Tests físicos
          - group:
            - paragraph: Club y cuenta
            - button:
              - generic:
                - img
              - generic:
                - generic: Pagos
            - button:
              - generic:
                - img
              - generic:
                - generic: Anuncios
            - button:
              - generic:
                - img
              - generic:
                - generic: Mi cuenta
    - main [ref=e21]:
      - generic [ref=e24]:
        - generic [ref=e25]:
          - paragraph [ref=e26]: Panel de Entrenador
          - heading "Asistencias" [level=1] [ref=e27]
        - link "Mi cuenta" [ref=e28]:
          - /url: /entrenador?section=configuracion
          - img [ref=e29]
          - text: Mi cuenta
      - generic [ref=e32]:
        - generic [ref=e33]:
          - generic [ref=e34]:
            - generic [ref=e35]:
              - heading "Control de Asistencias" [level=2] [ref=e36]:
                - img [ref=e38]
                - text: Control de Asistencias
              - paragraph [ref=e40]: Registro y seguimiento de entrenamientos
            - button "Registro Rápido" [ref=e43] [cursor=pointer]:
              - img [ref=e44]
              - text: Registro Rápido
          - generic [ref=e46]:
            - generic [ref=e48]:
              - generic [ref=e49]:
                - paragraph [ref=e50]: Total Registros
                - paragraph [ref=e51]: "0"
              - img [ref=e53]
            - generic [ref=e56]:
              - generic [ref=e57]:
                - paragraph [ref=e58]: Presentes
                - paragraph [ref=e59]: "0"
              - img [ref=e61]
            - generic [ref=e64]:
              - generic [ref=e65]:
                - paragraph [ref=e66]: Ausentes
                - paragraph [ref=e67]: "0"
              - img [ref=e69]
            - generic [ref=e72]:
              - generic [ref=e73]:
                - paragraph [ref=e74]: Asistencia Promedio
                - paragraph [ref=e75]: 0%
              - img [ref=e77]
          - generic [ref=e79]:
            - search "Filtros de asistencias" [ref=e81]:
              - generic [ref=e82]:
                - generic [ref=e83]:
                  - generic [ref=e84]: Buscar en historial
                  - searchbox "Buscar asistencias por atleta o categoria" [ref=e85]
                - generic [ref=e87]:
                  - paragraph [ref=e88]: "Registros mostrados: 0"
                  - paragraph [ref=e89]: "Filtros activos: 0"
              - generic [ref=e90]:
                - generic [ref=e91]:
                  - generic [ref=e92]: Desde
                  - textbox [ref=e93]: 2026-11-21
                - generic [ref=e94]:
                  - generic [ref=e95]: Hasta
                  - textbox [ref=e96]: 2026-11-28
                - generic [ref=e98]:
                  - button "Hoy" [ref=e99] [cursor=pointer]
                  - button "7 dias" [ref=e100] [cursor=pointer]
                  - button "30 dias" [ref=e101] [cursor=pointer]
                  - button "Mes actual" [ref=e102] [cursor=pointer]
                - generic [ref=e103]:
                  - generic [ref=e104]: Categoria
                  - combobox [ref=e105]:
                    - option "Todas las categorias" [selected]
                    - option "Iniciacion hombres"
                    - option "Iniciacion mujeres"
                    - option "Perfeccionamiento mujeres"
                    - option "Perfeccionamiento hombres"
                    - option "Master mujeres"
                - generic [ref=e106]:
                  - generic [ref=e107]: Atleta
                  - combobox [ref=e108]:
                    - option "Todos los atletas" [selected]
                    - option "Fixture6 Auditoria"
                    - option "Fixture5 Auditoria"
                    - option "Fixture4 Auditoria"
                    - option "Fixture3 Auditoria"
                    - option "Fixture2 Auditoria"
                    - option "Fixture7 Auditoria"
                    - option "Fixture1 Auditoria"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "Fixture Cierre"
                    - option "E2E25c23123508d Flow"
                    - option "E2E96e87fb9b428 Flow"
                    - option "E2Ec5163bd43093 Flow"
                    - option "E2E33ca3f7b1d56 Flow"
                    - option "E2Ec5a70dc502e3 Flow"
                    - option "E2E1efd3b3e0e2c Flow"
                    - option "E2E38f40f0a1e52 Flow"
                    - option "E2E830f3a41df57 Flow"
                    - option "E2Ef1c26588d364 Flow"
                    - option "E2E74179617a293 Flow"
                    - option "E2E6bd4009a2275 Flow"
                    - option "E2Eb1a9007bd4ca Flow"
                    - option "E2Eca50e8a14f8e Flow"
                    - option "E2E7cfaddab275c Flow"
                    - option "E2Ec03ee1200c00 Flow"
                    - option "E2Ed03076d6b4c0 Flow"
                    - option "E2E334fd6c525ce Flow"
                    - option "E2Eed9682c4a645 Flow"
                    - option "E2E8201a1c91a2b Flow"
                    - option "E2E24d7a5360597 Flow"
                    - option "E2Edcbcaeca4087 Flow"
                    - option "E2E242854944af8 Flow"
                    - option "E2E8973ebcbeff0 Flow"
                    - option "E2E4d658be3ad82 Flow"
                    - option "E2E91175a0fb117 Flow"
                    - option "E2E13d48e02bf58 Flow"
                    - option "E2Ee86c72218700 Flow"
                    - option "E2E0657483d13f1 Flow"
                    - option "E2E0781e6ad9e04 Flow"
                    - option "E2E8efff5be04d4 Flow"
                    - option "E2E0b330a5cf926 Flow"
                    - option "E2E0ea2ce01f579 Flow"
                    - option "E2E314f04fcecd7 Flow"
                    - option "E2Ea65d4724fe99 Flow"
                    - option "E2E187f6e4cff91 Flow"
                    - option "E2Eecab886658a3 Flow"
                    - option "E2E495bc88c3fe0 Flow"
                    - option "E2E2a50b7d1332b Flow"
                    - option "E2E6acec1d8edf7 Flow"
                    - option "E2E17d593128749 Flow"
                    - option "E2E2659726e3fd6 Flow"
                    - option "E2Eb7ced1bce36d Flow"
                    - option "E2E62b03a928299 Flow"
                    - option "E2Ed43af4aceb85 Flow"
                    - option "E2E1b296482b31e Flow"
                    - option "E2E9fc7deff4e26 Flow"
                    - option "E2E35288867e175 Flow"
                    - option "E2E5b237535276d Flow"
                    - option "E2E001d0097b7fe Flow"
                    - option "E2Eecb6a679cfab Flow"
                    - option "E2E286f240de6c7 Flow"
                    - option "E2Edf8b3c26faac Flow"
                    - option "E2E206a0712c99b Flow"
                    - option "E2E2a1850da4d16 Flow"
                    - option "E2E7e242f27bb3f Flow"
                    - option "E2Efaea8bc0d941 Flow"
                    - option "E2E44284ca628f5 Flow"
                    - option "E2E7c2b8abf9ddb Flow"
                    - option "Atleta Pruebas"
                - generic [ref=e109]:
                  - generic [ref=e110]: Metodo de pago
                  - combobox [ref=e111]:
                    - option "Todos" [selected]
                    - option "Mensualidad"
                    - option "Pago diario"
                    - option "Tarjeta"
              - generic [ref=e112]:
                - button "Limpiar" [ref=e113] [cursor=pointer]
                - button "Fecha (desc)" [ref=e114] [cursor=pointer]
            - generic [ref=e115]:
              - heading "Reportes Persistidos" [level=3] [ref=e116]:
                - img [ref=e117]
                - text: Reportes Persistidos
              - paragraph [ref=e119]: No hay reportes persistidos para el rango seleccionado.
            - generic [ref=e120]:
              - heading "Estadísticas por Categoría" [level=3] [ref=e121]:
                - img [ref=e122]
                - text: Estadísticas por Categoría
              - generic [ref=e124]:
                - generic [ref=e125]:
                  - heading "Iniciacion hombres" [level=4] [ref=e126]
                  - generic [ref=e127]:
                    - generic [ref=e128]: "Presentes: 0"
                    - generic [ref=e129]: "Total: 127"
                    - generic [ref=e130]: 0.0%
                - generic [ref=e131]:
                  - heading "Iniciacion mujeres" [level=4] [ref=e132]
                  - generic [ref=e133]:
                    - generic [ref=e134]: "Presentes: 0"
                    - generic [ref=e135]: "Total: 2"
                    - generic [ref=e136]: 0.0%
                - generic [ref=e137]:
                  - heading "Perfeccionamiento mujeres" [level=4] [ref=e138]
                  - generic [ref=e139]:
                    - generic [ref=e140]: "Presentes: 0"
                    - generic [ref=e141]: "Total: 1"
                    - generic [ref=e142]: 0.0%
                - generic [ref=e143]:
                  - heading "Perfeccionamiento hombres" [level=4] [ref=e144]
                  - generic [ref=e145]:
                    - generic [ref=e146]: "Presentes: 0"
                    - generic [ref=e147]: "Total: 1"
                    - generic [ref=e148]: 0.0%
                - generic [ref=e149]:
                  - heading "Master mujeres" [level=4] [ref=e150]
                  - generic [ref=e151]:
                    - generic [ref=e152]: "Presentes: 0"
                    - generic [ref=e153]: "Total: 1"
                    - generic [ref=e154]: 0.0%
            - generic [ref=e155]:
              - heading "Historial de Asistencias por Día" [level=3] [ref=e156]:
                - img [ref=e157]
                - text: Historial de Asistencias por Día
              - generic [ref=e159]:
                - img [ref=e161]
                - heading "No hay registros de asistencia" [level=3] [ref=e163]
                - paragraph [ref=e164]: Selecciona un rango de fechas o ajusta los filtros
        - button "Abrir guia del panel" [ref=e165] [cursor=pointer]:
          - img [ref=e166]
```

# Test source

```ts
  1   | const { test, expect } = require('@playwright/test');
  2   | const { loginAsRole, openPanelSection } = require('./helpers/adminNavigation');
  3   | 
  4   | for (const [role, credential, sections] of [
  5   |   ['trainer', 'TRAINER', ['usuarios', 'asistencias', 'tests-fisicos', 'pagos', 'anuncios', 'configuracion']],
  6   |   ['student', 'STUDENT', ['anuncios', 'progreso', 'mensualidad', 'asistencias', 'tests-fisicos', 'perfil', 'tienda']],
  7   | ]) {
  8   |   test(`${role}: every module renders without a JavaScript crash`, async ({ page }) => {
  9   |     test.skip(!process.env[`E2E_${credential}_EMAIL`] || !process.env[`E2E_${credential}_PASSWORD`], `Credentials required for ${role}`);
  10  |     test.setTimeout(120_000);
  11  |     const errors = [];
  12  |     page.on('pageerror', (error) => errors.push(error.message));
  13  |     await loginAsRole(page, role);
  14  |     for (const section of sections) {
  15  |       await test.step(section, async () => {
  16  |         await openPanelSection(page, role, section);
  17  |         await expect(page.locator(`[data-guide-id="${role}-menu-${section}"]:visible`)).toHaveAttribute('aria-current', 'page');
  18  |         await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();
> 19  |         expect(errors, `JavaScript errors in ${role}/${section}`).toEqual([]);
      |                                                                   ^ Error: JavaScript errors in trainer/asistencias
  20  |       });
  21  |     }
  22  |   });
  23  | }
  24  | 
  25  | for (const [role, credential, category, detail, heading] of [
  26  |   ['admin', 'ADMIN', 'Finanzas', 'Actividad', 'Actividad reciente'],
  27  |   ['trainer', 'TRAINER', 'Entrenamiento', 'Clasificación', 'Clasificación por categoría'],
  28  | ]) {
  29  |   test(`${role}: dashboard details and grouped modules stay easy to reach`, async ({ page }) => {
  30  |     test.skip(!process.env[`E2E_${credential}_EMAIL`] || !process.env[`E2E_${credential}_PASSWORD`], `Credentials required for ${role}`);
  31  |     await loginAsRole(page, role);
  32  | 
  33  |     const main = page.getByRole('main');
  34  |     const views = main.getByRole('group', { name: 'Vistas del resumen' });
  35  |     await expect(views.getByRole('button', { name: 'Resumen' })).toHaveAttribute('aria-pressed', 'true');
  36  |     await expect(main.getByRole('heading', { name: heading, exact: true })).toHaveCount(0);
  37  |     await views.getByRole('button', { name: 'Categorías' }).click();
  38  |     await expect(main.getByRole('heading', { name: 'Atletas por categoría' })).toBeVisible();
  39  |     await views.getByRole('button', { name: detail }).click();
  40  |     await expect(main.getByRole('heading', { name: heading, exact: true })).toBeVisible();
  41  | 
  42  |     await main.getByRole('link', { name: 'Mi cuenta' }).click();
  43  |     await expect(page).toHaveURL(/section=configuracion$/);
  44  |     await expect(main.getByRole('heading', { name: 'Mi cuenta', level: 1 })).toBeVisible();
  45  |     await page.goBack();
  46  |     await expect(views).toBeVisible();
  47  | 
  48  |     const toggle = page.getByRole('button', { name: 'Abrir secciones del panel' });
  49  |     if (await toggle.isVisible()) await toggle.click();
  50  |     const group = page.getByRole('group', { name: category, exact: true });
  51  |     const module = role === 'admin' ? 'Pagos' : 'Asistencias';
  52  |     await group.getByRole('button', { name: module, exact: true }).click();
  53  |     const expectedSection = role === 'admin' ? 'pagos' : 'asistencias';
  54  |     await expect(page).toHaveURL(new RegExp(`section=${expectedSection}$`));
  55  |     await expect(main.getByRole('heading', { name: module, level: 1 })).toBeVisible();
  56  |     await page.reload({ waitUntil: 'domcontentloaded' });
  57  |     await expect(main.getByRole('heading', { name: module, level: 1 })).toBeVisible();
  58  |   });
  59  | }
  60  | 
  61  | test('student: profile, progress and store shortcuts reach their visible destinations', async ({ page }) => {
  62  |   test.skip(!process.env.E2E_STUDENT_EMAIL || !process.env.E2E_STUDENT_PASSWORD, 'Credentials required for student');
  63  |   await loginAsRole(page, 'student');
  64  | 
  65  |   const navigation = page.getByRole('navigation', { name: 'Navegación principal' });
  66  |   const profile = navigation.getByRole('link', { name: 'Mi perfil', exact: true });
  67  |   const store = navigation.getByRole('link', { name: 'Tienda', exact: true });
  68  |   await expect(profile).toBeInViewport();
  69  |   await expect(store).toBeInViewport();
  70  |   await profile.click();
  71  |   await expect(profile).toHaveAttribute('aria-current', 'page');
  72  |   await expect(page.getByRole('heading', { name: 'Foto y apodo' })).toBeVisible();
  73  | 
  74  |   const options = page.getByRole('navigation', { name: 'Opciones de mi perfil' });
  75  |   await options.getByRole('link', { name: 'Avatar', exact: true }).click();
  76  |   await expect(page.getByRole('heading', { name: 'Elige tu avatar' })).toBeVisible();
  77  |   await options.getByRole('link', { name: 'Mi cuenta' }).click();
  78  |   await expect(page.getByRole('heading', { name: /configuraci[oó]n de perfil/i })).toBeVisible();
  79  | 
  80  |   await store.click();
  81  |   await expect(store).toHaveAttribute('aria-current', 'page');
  82  |   await expect(page.getByRole('heading', { name: 'Tienda', exact: true })).toBeVisible();
  83  |   const frames = page.getByRole('button', { name: 'Marcos', exact: true });
  84  |   await frames.click();
  85  |   await expect(frames).toHaveAttribute('aria-pressed', 'true');
  86  |   await page.getByRole('link', { name: 'Mis accesorios', exact: true }).click();
  87  |   await expect(page.getByRole('heading', { name: 'Mis accesorios' })).toBeVisible();
  88  |   await page.goBack();
  89  |   await expect(page.getByRole('heading', { name: 'Tienda', exact: true })).toBeVisible();
  90  | 
  91  |   const progress = navigation.getByRole('link', { name: 'Mi progreso', exact: true });
  92  |   const menuButton = navigation.getByRole('button', { name: 'Abrir menú' });
  93  |   const mobileMenu = page.getByRole('list', { name: 'Menú móvil' });
  94  |   if (await menuButton.isVisible()) {
  95  |     await menuButton.press('Enter');
  96  |     await expect(mobileMenu.getByRole('link').first()).toBeFocused();
  97  |     await page.keyboard.press('Escape');
  98  |     await expect(menuButton).toBeFocused();
  99  |   }
  100 |   if (await progress.isVisible()) {
  101 |     await progress.click();
  102 |   } else {
  103 |     await menuButton.click();
  104 |     await mobileMenu.getByRole('link', { name: 'Mi progreso' }).click();
  105 |   }
  106 |   await expect(page.getByRole('heading', { name: 'Mi progreso', exact: true })).toBeVisible();
  107 |   const progressViews = page.getByRole('group', { name: 'Vistas de mi progreso' });
  108 | 
  109 |   await progressViews.getByRole('button', { name: 'Mis puntos' }).click();
  110 |   await expect(page.getByRole('heading', { name: 'Historial de puntos' })).toBeVisible();
  111 |   await progressViews.getByRole('button', { name: 'Retos', exact: true }).click();
  112 |   await expect(page.getByRole('heading', { name: 'Tu próximo reto' })).toBeVisible();
  113 |   await expect(page.getByRole('heading', { name: 'Historial de puntos' })).toHaveCount(0);
  114 |   await progressViews.getByRole('button', { name: 'Logros', exact: true }).click();
  115 |   await expect(page.getByRole('heading', { name: 'Logros obtenidos' })).toBeVisible();
  116 |   await expect(page.getByRole('heading', { name: 'Pistas guardadas' })).toBeHidden();
  117 |   await page.getByText('Pistas y secretos', { exact: true }).click();
  118 |   await expect(page.getByRole('heading', { name: 'Pistas guardadas' })).toBeVisible();
  119 | 
```