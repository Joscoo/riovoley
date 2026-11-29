# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin.provisioning-notifications.smoke.spec.js >> admin smoke: provisioning + notifications entrypoints
- Location: tests\e2e\admin.provisioning-notifications.smoke.spec.js:7:1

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
  7  | test('admin smoke: provisioning + notifications entrypoints', async ({ page }) => {
  8  |   test.skip(!ADMIN_EMAIL || !ADMIN_PASSWORD, 'Missing E2E_ADMIN_EMAIL/E2E_ADMIN_PASSWORD environment variables.');
  9  | 
  10 |   await loginAsAdmin(page);
  11 |   await openAdminSection(page, 'usuarios');
> 12 |   await expect(page.getByRole('main').getByRole('heading', { name: /gesti[oó]n de usuarios/i })).toBeVisible();
     |                                                                                                  ^ Error: expect(locator).toBeVisible() failed
  13 | 
  14 |   const athletesTab = page.getByRole('tab', { name: /estudiantes/i }).first();
  15 |   await expect(athletesTab).toBeVisible({ timeout: 10000 });
  16 |   await athletesTab.click();
  17 |   await expect(page.locator('#user-filters-atleta-search')).toBeVisible();
  18 | 
  19 |   const addAthleteButton = page.getByRole('button', { name: /agregar estudiante/i }).first();
  20 |   await expect(addAthleteButton).toBeVisible({ timeout: 10000 });
  21 |   await addAthleteButton.click();
  22 | 
  23 |   await expect(page.getByRole('dialog')).toContainText(/agregar nuevo estudiante/i);
  24 |   await page.getByRole('button', { name: /cerrar modal/i }).first().click();
  25 | 
  26 |   const notificationsButton = page.getByRole('button', { name: /notificaciones/i }).first();
  27 |   await expect(notificationsButton).toBeVisible({ timeout: 10000 });
  28 |   await notificationsButton.click();
  29 |   await expect(page.getByText(/^Notificaciones$/).first()).toBeVisible({ timeout: 10000 });
  30 | });
  31 | 
```