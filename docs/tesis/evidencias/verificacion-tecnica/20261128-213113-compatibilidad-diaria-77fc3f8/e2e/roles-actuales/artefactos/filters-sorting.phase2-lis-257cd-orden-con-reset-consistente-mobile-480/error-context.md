# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: filters-sorting.phase2-lists.spec.js >> phase2 athletes tab: filtros y orden con reset consistente
- Location: tests\e2e\filters-sorting.phase2-lists.spec.js:7:1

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
  7  | test('phase2 athletes tab: filtros y orden con reset consistente', async ({ page }) => {
  8  |   test.skip(!ADMIN_EMAIL || !ADMIN_PASSWORD, 'Missing E2E_ADMIN_EMAIL/E2E_ADMIN_PASSWORD environment variables.');
  9  | 
  10 |   await loginAsAdmin(page);
  11 |   await openAdminSection(page, 'usuarios');
> 12 |   await expect(page.getByRole('main').getByRole('heading', { name: /gesti[oó]n de usuarios/i })).toBeVisible();
     |                                                                                                  ^ Error: expect(locator).toBeVisible() failed
  13 | 
  14 |   const athletesTab = page.getByRole('tab', { name: /estudiantes/i }).first();
  15 |   await expect(athletesTab).toBeVisible();
  16 |   await athletesTab.click();
  17 | 
  18 |   const search = page.locator('#user-filters-atleta-search');
  19 |   const category = page.locator('#user-filters-atleta-category');
  20 |   const status = page.locator('#user-filters-atleta-status');
  21 |   const sortBy = page.locator('#user-filters-atleta-sort-by');
  22 |   const sortOrder = page.locator('#user-filters-atleta-sort-order');
  23 |   const reset = page.locator('#user-filters-atleta-reset');
  24 | 
  25 |   await expect(search).toBeVisible();
  26 |   await expect(category).toBeVisible();
  27 |   await expect(status).toBeVisible();
  28 |   await expect(sortBy).toBeVisible();
  29 |   await expect(sortOrder).toBeVisible();
  30 |   await expect(reset).toBeVisible();
  31 | 
  32 |   await search.fill('e2e-athletes-phase2');
  33 |   await expect(search).toHaveValue('e2e-athletes-phase2');
  34 |   await category.selectOption('iniciacion_hombres');
  35 |   await expect(category).toHaveValue('iniciacion_hombres');
  36 |   await status.selectOption('active');
  37 |   await expect(status).toHaveValue('active');
  38 |   await sortBy.selectOption('nombre');
  39 |   await expect(sortBy).toHaveValue('nombre');
  40 |   await sortOrder.selectOption('desc');
  41 |   await expect(sortOrder).toHaveValue('desc');
  42 | 
  43 |   await reset.click();
  44 |   await expect(search).toHaveValue('');
  45 |   await expect(category).toHaveValue('');
  46 |   await expect(status).toHaveValue('all');
  47 |   await expect(sortBy).toHaveValue('apellido');
  48 |   await expect(sortOrder).toHaveValue('asc');
  49 | });
  50 | 
  51 | test('phase2 schedules: filtros y orden con limpiar filtros', async ({ page }) => {
  52 |   test.skip(!ADMIN_EMAIL || !ADMIN_PASSWORD, 'Missing E2E_ADMIN_EMAIL/E2E_ADMIN_PASSWORD environment variables.');
  53 | 
  54 |   await loginAsAdmin(page);
  55 |   await openAdminSection(page, 'horarios');
  56 |   await expect(page.getByRole('main').getByRole('heading', { name: /gesti[oó]n de horarios/i })).toBeVisible();
  57 | 
  58 |   const day = page.locator('#schedules-filter-day');
  59 |   const category = page.locator('#schedules-filter-category');
  60 |   const sortField = page.locator('#schedules-sort-field');
  61 |   const sortDirection = page.locator('#schedules-sort-direction');
  62 |   const reset = page.locator('#schedules-clear-filters');
  63 | 
  64 |   await expect(day).toBeVisible();
  65 |   await expect(category).toBeVisible();
  66 |   await expect(sortField).toBeVisible();
  67 |   await expect(sortDirection).toBeVisible();
  68 |   await expect(reset).toBeVisible();
  69 | 
  70 |   await day.selectOption('martes');
  71 |   await expect(day).toHaveValue('martes');
  72 |   await category.selectOption('open_gym');
  73 |   await expect(category).toHaveValue('open_gym');
  74 |   await sortField.selectOption('hora_inicio');
  75 |   await expect(sortField).toHaveValue('hora_inicio');
  76 |   await sortDirection.selectOption('desc');
  77 |   await expect(sortDirection).toHaveValue('desc');
  78 | 
  79 |   await reset.click();
  80 |   await expect(day).toHaveValue('todos');
  81 |   await expect(category).toHaveValue('todos');
  82 |   await expect(sortField).toHaveValue('dia_semana');
  83 |   await expect(sortDirection).toHaveValue('asc');
  84 | });
  85 | 
```