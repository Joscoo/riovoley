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
      - list [ref=e8]:
        - listitem [ref=e9]:
          - link "Inicio" [ref=e10] [cursor=pointer]:
            - /url: /
        - listitem [ref=e11]:
          - link "Sobre Nosotros" [ref=e12] [cursor=pointer]:
            - /url: /sobre
        - listitem [ref=e13]:
          - link "Horarios" [ref=e14] [cursor=pointer]:
            - /url: /horarios
        - listitem [ref=e15]:
          - link "Panel de Administración" [ref=e16] [cursor=pointer]:
            - /url: /admin
            - img [ref=e17]
            - text: Panel de Administración
      - button "Notificaciones" [ref=e20] [cursor=pointer]:
        - img [ref=e21]
        - generic [ref=e23]: 9+
      - generic [ref=e24]:
        - generic [ref=e25]:
          - generic [ref=e26]: Administrador Pruebas
          - generic [ref=e27]: Administrador
        - button [ref=e28] [cursor=pointer]:
          - img [ref=e29]
  - generic [ref=e33]:
    - navigation "Navegacion del panel" [ref=e35]:
      - button "Colapsar menu lateral" [ref=e37] [cursor=pointer]:
        - img [ref=e38]
      - generic [ref=e40]:
        - img [ref=e42]
        - generic [ref=e44]:
          - heading "Administrador Pruebas" [level=3] [ref=e45]
          - paragraph [ref=e46]: Administrador
      - generic [ref=e47]:
        - button "Resumen" [ref=e49] [cursor=pointer]:
          - img [ref=e51]
          - generic [ref=e54]: Resumen
        - group "Personas y entrenamiento" [ref=e55]:
          - paragraph [ref=e56]: Personas y entrenamiento
          - button "Gestión de usuarios" [active] [ref=e57] [cursor=pointer]:
            - img [ref=e59]
            - generic [ref=e62]: Gestión de usuarios
          - button "Asistencias" [ref=e63] [cursor=pointer]:
            - img [ref=e65]
            - generic [ref=e68]: Asistencias
          - button "Tests físicos" [ref=e69] [cursor=pointer]:
            - img [ref=e71]
            - generic [ref=e74]: Tests físicos
          - button "Horarios" [ref=e75] [cursor=pointer]:
            - img [ref=e77]
            - generic [ref=e80]: Horarios
        - group "Finanzas" [ref=e81]:
          - paragraph [ref=e82]: Finanzas
          - button "Pagos" [ref=e83] [cursor=pointer]:
            - img [ref=e85]
            - generic [ref=e88]: Pagos
          - button "Revisión financiera" [ref=e89] [cursor=pointer]:
            - img [ref=e91]
            - generic [ref=e94]: Revisión financiera
          - button "Reportes" [ref=e95] [cursor=pointer]:
            - img [ref=e97]
            - generic [ref=e100]: Reportes
        - group "Club y cuenta" [ref=e101]:
          - paragraph [ref=e102]: Club y cuenta
          - button "Anuncios" [ref=e103] [cursor=pointer]:
            - img [ref=e105]
            - generic [ref=e108]: Anuncios
          - button "Recompensas" [ref=e109] [cursor=pointer]:
            - img [ref=e111]
            - generic [ref=e114]: Recompensas
          - button "Mi cuenta" [ref=e115] [cursor=pointer]:
            - img [ref=e117]
            - generic [ref=e120]: Mi cuenta
    - main [ref=e121]:
      - generic [ref=e124]:
        - generic [ref=e125]:
          - paragraph [ref=e126]: Panel de Administración
          - heading "Gestión de usuarios" [level=1] [ref=e127]
        - link "Mi cuenta" [ref=e128] [cursor=pointer]:
          - /url: /admin?section=configuracion
          - img [ref=e129]
          - text: Mi cuenta
      - generic [ref=e132]:
        - generic [ref=e133]:
          - generic [ref=e134]:
            - img [ref=e136]
            - generic [ref=e138]:
              - heading "Gestión de Usuarios" [level=1] [ref=e139]
              - paragraph [ref=e140]: Administrar estudiantes, entrenadores y administradores del club
          - tablist [ref=e141]:
            - tab "Estudiantes" [selected] [ref=e142] [cursor=pointer]:
              - generic [ref=e144]:
                - img [ref=e146]
                - paragraph [ref=e150]: Estudiantes
            - tab "Entrenadores" [ref=e151] [cursor=pointer]:
              - generic [ref=e152]:
                - img [ref=e154]
                - paragraph [ref=e158]: Entrenadores
            - tab "Administradores" [ref=e159] [cursor=pointer]:
              - generic [ref=e160]:
                - img [ref=e162]
                - paragraph [ref=e166]: Administradores
          - generic [ref=e168]:
            - generic [ref=e169]:
              - generic [ref=e170]:
                - heading "Estudiantes" [level=2] [ref=e171]:
                  - img [ref=e173]
                  - text: Estudiantes
                - paragraph [ref=e175]: 0 estudiantes encontrados - 0 activos, 0 suspendidos
              - button "Agregar Estudiante" [ref=e177] [cursor=pointer]:
                - img [ref=e178]
                - text: Agregar Estudiante
            - generic [ref=e180]:
              - generic [ref=e182]:
                - generic [ref=e183]:
                  - paragraph [ref=e184]: Total Estudiantes
                  - paragraph [ref=e185]: "0"
                - img [ref=e187]
              - generic [ref=e190]:
                - generic [ref=e191]:
                  - paragraph [ref=e192]: Activos
                  - paragraph [ref=e193]: "0"
                - img [ref=e195]
              - generic [ref=e198]:
                - generic [ref=e199]:
                  - paragraph [ref=e200]: Suspendidos
                  - paragraph [ref=e201]: "0"
                - img [ref=e203]
              - generic [ref=e206]:
                - generic [ref=e207]:
                  - paragraph [ref=e208]: Categorías
                  - paragraph [ref=e209]: "0"
                - img [ref=e211]
            - search "Filtros de busqueda" [ref=e214]:
              - generic [ref=e215]:
                - generic [ref=e216]:
                  - generic [ref=e217]: Buscar
                  - searchbox "Buscar usuarios por nombre, apellido o email" [ref=e218]
                - generic [ref=e219]:
                  - generic [ref=e220]: Categoria
                  - combobox "Filtrar por categoria deportiva" [ref=e221]:
                    - option "Todas las categorias" [selected]
                    - option "Iniciacion Hombres"
                    - option "Iniciacion Mujeres"
                    - option "Master Mujeres"
                    - option "master_hombres"
                    - option "Perfeccionamiento Hombres"
                    - option "Perfeccionamiento Mujeres"
              - generic [ref=e222]:
                - generic [ref=e223]:
                  - generic [ref=e224]: Estado
                  - combobox "Filtrar por estado del usuario" [ref=e225]:
                    - option "Todos los estados" [selected]
                    - option "Activos"
                    - option "Suspendidos"
                - generic [ref=e226]:
                  - generic [ref=e227]: Ordenar por
                  - combobox "Criterio de ordenamiento" [ref=e228]:
                    - option "Apellido" [selected]
                    - option "Nombre"
                    - option "Categoria"
                    - option "Edad"
                    - option "Fecha de registro"
                - generic [ref=e229]:
                  - generic [ref=e230]: Direccion
                  - combobox "Direccion de ordenamiento" [ref=e231]:
                    - option "Ascendente (A-Z)" [selected]
                    - option "Descendente (Z-A)"
                - button "Limpiar filtros" [ref=e233] [cursor=pointer]: Limpiar
            - status [ref=e235]:
              - paragraph [ref=e237]: Cargando estudiantes...
              - generic [ref=e238]: Cargando
        - button "Abrir guia del panel" [ref=e239] [cursor=pointer]:
          - img [ref=e240]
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