# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: filters-sorting.user-management.spec.js >> user-management tabs: filtros y orden se actualizan y resetean por tab
- Location: tests\e2e\filters-sorting.user-management.spec.js:53:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('main').getByRole('heading', { name: /gesti[oó]n de usuarios/i })
Expected: visible
Error: strict mode violation: getByRole('main').getByRole('heading', { name: /gesti[oó]n de usuarios/i }) resolved to 2 elements:
    1) <h1 class="mt-0.5 break-words text-lg font-black leading-tight text-white">Gestión de usuarios</h1> aka getByRole('heading', { name: 'Gestión de usuarios', exact: true })
    2) <h1 class="text-2xl font-black text-white">Gestión de Usuarios</h1> aka getByRole('heading', { name: 'Gestión de Usuarios', exact: true })

Call log:
  - Expect "toBeVisible" with timeout 10000ms
  - waiting for getByRole('main').getByRole('heading', { name: /gesti[oó]n de usuarios/i })

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Saltar al contenido" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - navigation "Navegación principal" [ref=e4]:
    - link "Logo Riovoley" [ref=e5] [cursor=pointer]:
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
            - heading [level=3]: Administrador Pruebas
            - paragraph: Administrador
        - generic:
          - generic:
            - button:
              - generic:
                - img
              - generic:
                - generic: Resumen
          - group:
            - paragraph: Personas y entrenamiento
            - button:
              - generic:
                - img
              - generic:
                - generic: Gestión de usuarios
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
            - button:
              - generic:
                - img
              - generic:
                - generic: Horarios
          - group:
            - paragraph: Finanzas
            - button:
              - generic:
                - img
              - generic:
                - generic: Pagos
            - button:
              - generic:
                - img
              - generic:
                - generic: Revisión financiera
            - button:
              - generic:
                - img
              - generic:
                - generic: Reportes
          - group:
            - paragraph: Club y cuenta
            - button:
              - generic:
                - img
              - generic:
                - generic: Anuncios
            - button:
              - generic:
                - img
              - generic:
                - generic: Recompensas
            - button:
              - generic:
                - img
              - generic:
                - generic: Mi cuenta
    - main [ref=e21]:
      - generic [ref=e24]:
        - generic [ref=e25]:
          - paragraph [ref=e26]: Panel de Administración
          - heading "Gestión de usuarios" [level=1] [ref=e27]
        - link "Mi cuenta" [ref=e28] [cursor=pointer]:
          - /url: /admin?section=configuracion
          - img [ref=e29]
          - text: Mi cuenta
      - generic [ref=e32]:
        - generic [ref=e33]:
          - generic [ref=e34]:
            - img [ref=e36]
            - generic [ref=e38]:
              - heading "Gestión de Usuarios" [level=1] [ref=e39]
              - paragraph [ref=e40]: Administrar estudiantes, entrenadores y administradores del club
          - tablist [ref=e41]:
            - tab "Estudiantes" [selected] [ref=e42] [cursor=pointer]:
              - generic [ref=e44]:
                - img [ref=e46]
                - paragraph [ref=e50]: Estudiantes
            - tab "Entrenadores" [ref=e51] [cursor=pointer]:
              - generic [ref=e52]:
                - img [ref=e54]
                - paragraph [ref=e58]: Entrenadores
            - tab "Administradores" [ref=e59] [cursor=pointer]:
              - generic [ref=e60]:
                - img [ref=e62]
                - paragraph [ref=e66]: Administradores
          - generic [ref=e68]:
            - generic [ref=e69]:
              - generic [ref=e70]:
                - heading "Estudiantes" [level=2] [ref=e71]:
                  - img [ref=e73]
                  - text: Estudiantes
                - paragraph [ref=e75]: 0 estudiantes encontrados - 0 activos, 0 suspendidos
              - button "Agregar Estudiante" [ref=e77] [cursor=pointer]:
                - img [ref=e78]
                - text: Agregar Estudiante
            - generic [ref=e80]:
              - generic [ref=e82]:
                - generic [ref=e83]:
                  - paragraph [ref=e84]: Total Estudiantes
                  - paragraph [ref=e85]: "0"
                - img [ref=e87]
              - generic [ref=e90]:
                - generic [ref=e91]:
                  - paragraph [ref=e92]: Activos
                  - paragraph [ref=e93]: "0"
                - img [ref=e95]
              - generic [ref=e98]:
                - generic [ref=e99]:
                  - paragraph [ref=e100]: Suspendidos
                  - paragraph [ref=e101]: "0"
                - img [ref=e103]
              - generic [ref=e106]:
                - generic [ref=e107]:
                  - paragraph [ref=e108]: Categorías
                  - paragraph [ref=e109]: "0"
                - img [ref=e111]
            - search "Filtros de busqueda" [ref=e114]:
              - generic [ref=e115]:
                - generic [ref=e116]:
                  - generic [ref=e117]: Buscar
                  - searchbox "Buscar usuarios por nombre, apellido o email" [ref=e118]
                - generic [ref=e119]:
                  - generic [ref=e120]: Categoria
                  - combobox "Filtrar por categoria deportiva" [ref=e121]:
                    - option "Todas las categorias" [selected]
                    - option "Iniciacion Hombres"
                    - option "Iniciacion Mujeres"
                    - option "Master Mujeres"
                    - option "master_hombres"
                    - option "Perfeccionamiento Hombres"
                    - option "Perfeccionamiento Mujeres"
              - generic [ref=e122]:
                - generic [ref=e123]:
                  - generic [ref=e124]: Estado
                  - combobox "Filtrar por estado del usuario" [ref=e125]:
                    - option "Todos los estados" [selected]
                    - option "Activos"
                    - option "Suspendidos"
                - generic [ref=e126]:
                  - generic [ref=e127]: Ordenar por
                  - combobox "Criterio de ordenamiento" [ref=e128]:
                    - option "Apellido" [selected]
                    - option "Nombre"
                    - option "Categoria"
                    - option "Edad"
                    - option "Fecha de registro"
                - generic [ref=e129]:
                  - generic [ref=e130]: Direccion
                  - combobox "Direccion de ordenamiento" [ref=e131]:
                    - option "Ascendente (A-Z)" [selected]
                    - option "Descendente (Z-A)"
                - button "Limpiar filtros" [ref=e133] [cursor=pointer]: Limpiar
            - status [ref=e135]:
              - paragraph [ref=e137]: Cargando estudiantes...
              - generic [ref=e138]: Cargando
        - button "Abrir guia del panel" [ref=e139] [cursor=pointer]:
          - img [ref=e140]
```

# Test source

```ts
  1  | const { test, expect } = require('@playwright/test');
  2  | const { openAdminSection, loginAsAdmin } = require('./helpers/adminNavigation');
  3  | 
  4  | const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL;
  5  | const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;
  6  | 
  7  | async function assertFiltersResetForTab(page, scope, { expectCategory = false } = {}) {
  8  |   const search = page.locator(`#user-filters-${scope}-search`);
  9  |   const status = page.locator(`#user-filters-${scope}-status`);
  10 |   const sortBy = page.locator(`#user-filters-${scope}-sort-by`);
  11 |   const sortOrder = page.locator(`#user-filters-${scope}-sort-order`);
  12 |   const reset = page.locator(`#user-filters-${scope}-reset`);
  13 |   const category = page.locator(`#user-filters-${scope}-category`);
  14 | 
  15 |   await expect(search).toBeVisible();
  16 |   await expect(status).toBeVisible();
  17 |   await expect(sortBy).toBeVisible();
  18 |   await expect(sortOrder).toBeVisible();
  19 |   await expect(reset).toBeVisible();
  20 | 
  21 |   await search.fill(`e2e-${scope}-search`);
  22 |   await expect(search).toHaveValue(`e2e-${scope}-search`);
  23 | 
  24 |   await status.selectOption('active');
  25 |   await expect(status).toHaveValue('active');
  26 | 
  27 |   await sortBy.selectOption('nombre');
  28 |   await expect(sortBy).toHaveValue('nombre');
  29 | 
  30 |   await sortOrder.selectOption('desc');
  31 |   await expect(sortOrder).toHaveValue('desc');
  32 | 
  33 |   if (expectCategory) {
  34 |     await expect(category).toBeVisible();
  35 |     await category.selectOption('iniciacion_hombres');
  36 |     await expect(category).toHaveValue('iniciacion_hombres');
  37 |   } else {
  38 |     await expect(category).toHaveCount(0);
  39 |   }
  40 | 
  41 |   await reset.click();
  42 | 
  43 |   await expect(search).toHaveValue('');
  44 |   await expect(status).toHaveValue('all');
  45 |   await expect(sortBy).toHaveValue('apellido');
  46 |   await expect(sortOrder).toHaveValue('asc');
  47 | 
  48 |   if (expectCategory) {
  49 |     await expect(category).toHaveValue('');
  50 |   }
  51 | }
  52 | 
  53 | test('user-management tabs: filtros y orden se actualizan y resetean por tab', async ({ page }) => {
  54 |   test.skip(!ADMIN_EMAIL || !ADMIN_PASSWORD, 'Missing E2E_ADMIN_EMAIL/E2E_ADMIN_PASSWORD environment variables.');
  55 | 
  56 |   await loginAsAdmin(page);
  57 |   await openAdminSection(page, 'usuarios');
> 58 |   await expect(page.getByRole('main').getByRole('heading', { name: /gesti[oó]n de usuarios/i })).toBeVisible();
     |                                                                                                  ^ Error: expect(locator).toBeVisible() failed
  59 | 
  60 |   const athletesTab = page.getByRole('tab', { name: /estudiantes/i }).first();
  61 |   await expect(athletesTab).toBeVisible();
  62 |   await athletesTab.click();
  63 |   await assertFiltersResetForTab(page, 'atleta', { expectCategory: true });
  64 | 
  65 |   const trainersTab = page.getByRole('tab', { name: /entrenadores/i }).first();
  66 |   await expect(trainersTab).toBeVisible();
  67 |   await trainersTab.click();
  68 |   await assertFiltersResetForTab(page, 'entrenador', { expectCategory: false });
  69 | 
  70 |   const adminsTab = page.getByRole('tab', { name: /administradores/i }).first();
  71 |   await expect(adminsTab).toBeVisible();
  72 |   await adminsTab.click();
  73 |   await assertFiltersResetForTab(page, 'administrador', { expectCategory: false });
  74 | });
  75 | 
```