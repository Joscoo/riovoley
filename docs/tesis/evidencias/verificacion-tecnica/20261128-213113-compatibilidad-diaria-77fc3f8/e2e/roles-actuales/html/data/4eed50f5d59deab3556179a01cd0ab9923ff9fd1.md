# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin.modules-navigation.spec.js >> admin: every module opens without a JavaScript crash
- Location: tests\e2e\admin.modules-navigation.spec.js:4:1

# Error details

```
Error: JavaScript errors after opening revision-financiera

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "/127.0.0.1:55321/rest/v1/users?select=*&id=in.%28927b2d4f-733d-4bd6-9677-18fe26244f7d%2C6f1db1c2-0552-4310-b583-55ee736f93c5%2C398767bd-3cb8-4844-bd34-4228f391b132%2C9578fe6e-915f-4cca-9fff-4896a42925af%2C00644550-de5d-4739-88c5-bc26efd8b9fc%2Cd88424a8-42b0-4d12-8eef-00708312e559%2C14f05fbc-ec06-4e21-99e0-971ffb872656%2C66eaa9aa-7bdc-4c77-8d54-41fa03eb275d%2C3130a46f-cb16-4904-a214-a088f3f2cc3c%2Ca545b642-db85-4938-b6ae-c91b46d52e29%2C9786bd21-9bb5-46e8-9498-eebd8e10b109%2C99718d89-5649-473d-ac70-0aa...%2Cf208e0a2-a9c2-4a4c-b52d-644f63933593%2C393da725-f435-42d6-b604-888d39fdae42%2C46b55696-a344-49f0-a617-d4e90a907414%2C54de0b8b-350d-4130-b9ae-0a7ec40cc45d%2C19713713-b878-43fe-a57d-3b57091f27b7%2C61d8598d-efb4-4228-9f3e-cd610fee40b9%2C4a403eeb-d3cb-4944-b28b-362a21b9325c%2Ce8037c75-eca6-4a98-ae8b-01e5af7c1085%2Ce3f727bb-70b8-4a17-879a-a8bd05076660%2C196ffe15-baa2-4714-8f6b-7e515369a288%2C549b0c3b-10f5-4cdd-b0f4-9cc1b0789a8a%2Cea9167e2-bd00-40a9-a336-aa35dce8730b%2C0da9a2a6-f070-4ba2-bb33-f0424ff42ab3%29 due to access control checks.",
+   "/127.0.0.1:55321/rest/v1/users?select=*&id=in.%28927b2d4f-733d-4bd6-9677-18fe26244f7d%2C6f1db1c2-0552-4310-b583-55ee736f93c5%2C398767bd-3cb8-4844-bd34-4228f391b132%2C9578fe6e-915f-4cca-9fff-4896a42925af%2C00644550-de5d-4739-88c5-bc26efd8b9fc%2Cd88424a8-42b0-4d12-8eef-00708312e559%2C14f05fbc-ec06-4e21-99e0-971ffb872656%2C66eaa9aa-7bdc-4c77-8d54-41fa03eb275d%2C3130a46f-cb16-4904-a214-a088f3f2cc3c%2Ca545b642-db85-4938-b6ae-c91b46d52e29%2C9786bd21-9bb5-46e8-9498-eebd8e10b109%2C99718d89-5649-473d-ac70-0aa...%2Cf208e0a2-a9c2-4a4c-b52d-644f63933593%2C393da725-f435-42d6-b604-888d39fdae42%2C46b55696-a344-49f0-a617-d4e90a907414%2C54de0b8b-350d-4130-b9ae-0a7ec40cc45d%2C19713713-b878-43fe-a57d-3b57091f27b7%2C61d8598d-efb4-4228-9f3e-cd610fee40b9%2C4a403eeb-d3cb-4944-b28b-362a21b9325c%2Ce8037c75-eca6-4a98-ae8b-01e5af7c1085%2Ce3f727bb-70b8-4a17-879a-a8bd05076660%2C196ffe15-baa2-4714-8f6b-7e515369a288%2C549b0c3b-10f5-4cdd-b0f4-9cc1b0789a8a%2Cea9167e2-bd00-40a9-a336-aa35dce8730b%2C0da9a2a6-f070-4ba2-bb33-f0424ff42ab3%29 due to access control checks.",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e1]:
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
            - heading "Revisión financiera" [level=1] [ref=e27]
          - link "Mi cuenta" [ref=e28]:
            - /url: /admin?section=configuracion
            - img [ref=e29]
            - text: Mi cuenta
        - generic [ref=e32]:
          - generic [ref=e33]:
            - generic [ref=e35]:
              - heading "Revision Financiera" [level=2] [ref=e36]:
                - img [ref=e38]
                - text: Revision Financiera
              - paragraph [ref=e40]: KPIs ejecutivos, tendencia de ingresos, deuda mensual y control de pagos diarios por asistencia.
            - generic [ref=e42]:
              - generic [ref=e43]:
                - generic [ref=e44]:
                  - img [ref=e45]
                  - text: Lectura ejecutiva
                - generic [ref=e47]:
                  - heading "Prioriza ingresos, cobertura y riesgo sin perder el detalle operativo." [level=2] [ref=e48]
                  - paragraph [ref=e49]: "Este tablero concentra lo que requiere decision rapida: flujo mensual, peso del pago diario y cartera vencida con contexto de actividad reciente."
                - generic [ref=e50]:
                  - generic [ref=e53]:
                    - paragraph [ref=e54]: Atletas con deuda
                    - paragraph [ref=e55]: "38"
                    - paragraph [ref=e56]: casos abiertos
                  - generic [ref=e59]:
                    - paragraph [ref=e60]: Mensualidades vencidas
                    - paragraph [ref=e61]: "38"
                    - paragraph [ref=e62]: meses acumulados
                  - generic [ref=e65]:
                    - paragraph [ref=e66]: Asistencias del mes
                    - paragraph [ref=e67]: "0"
                    - paragraph [ref=e68]: actividad registrada
              - generic [ref=e69]:
                - generic [ref=e70]:
                  - generic [ref=e71]:
                    - paragraph [ref=e72]: Ingreso total
                    - paragraph [ref=e73]: $0.00
                    - paragraph [ref=e74]: Mensualidades y cobros diarios consolidados en el corte actual.
                  - img [ref=e76]
                - generic [ref=e78]:
                  - generic [ref=e79]:
                    - paragraph [ref=e80]: Deuda estimada
                    - paragraph [ref=e81]: $1,312.50
                    - paragraph [ref=e82]: Saldo vencido acumulado sobre el que conviene intervenir primero.
                  - img [ref=e84]
            - generic [ref=e86]:
              - generic [ref=e89]:
                - generic [ref=e90]:
                  - paragraph [ref=e91]: Ingreso Total Mes
                  - paragraph [ref=e92]: $0.00
                  - paragraph [ref=e93]: Mensualidades y cobros diarios consolidados.
                - img [ref=e95]
              - generic [ref=e99]:
                - generic [ref=e100]:
                  - paragraph [ref=e101]: Pago Diario Mes
                  - paragraph [ref=e102]: $0.00
                  - paragraph [ref=e103]: 0 asistencias cobradas a $2.
                - img [ref=e105]
              - generic [ref=e109]:
                - generic [ref=e110]:
                  - paragraph [ref=e111]: Deuda Estimada
                  - paragraph [ref=e112]: $1,312.50
                  - paragraph [ref=e113]: 38 atletas con saldo vencido.
                - img [ref=e115]
              - generic [ref=e119]:
                - generic [ref=e120]:
                  - paragraph [ref=e121]: Cobertura Activa
                  - paragraph [ref=e122]: "55"
                  - paragraph [ref=e123]: Atletas con mensualidad vigente hoy.
                - img [ref=e125]
            - generic [ref=e127]:
              - generic [ref=e128]:
                - generic [ref=e130]:
                  - heading "Tendencia Financiera" [level=3] [ref=e131]
                  - paragraph [ref=e132]: "Pico reciente: $3,225.00. Vista consolidada de los ultimos 6 meses."
                - generic [ref=e134]:
                  - list [ref=e136]:
                    - listitem [ref=e137]:
                      - img "Pago diario legend icon" [ref=e138]
                      - text: Pago diario
                    - listitem [ref=e140]:
                      - img "Total combinado legend icon" [ref=e141]
                      - text: Total combinado
                  - application [ref=e143]:
                    - generic [ref=e156]:
                      - generic [ref=e157]:
                        - generic [ref=e159]: jun 2026
                        - generic [ref=e161]: jul 2026
                        - generic [ref=e163]: ago 2026
                        - generic [ref=e165]: sept 2026
                        - generic [ref=e167]: oct 2026
                        - generic [ref=e169]: nov 2026
                      - generic [ref=e170]:
                        - generic [ref=e172]: "0"
                        - generic [ref=e174]: "850"
                        - generic [ref=e176]: "1700"
                        - generic [ref=e178]: "2550"
                        - generic [ref=e180]: "3400"
              - generic [ref=e181]:
                - generic [ref=e183]:
                  - heading "Mix de Ingresos" [level=3] [ref=e184]
                  - paragraph [ref=e185]: Lectura rapida para ver si el flujo depende mas de mensualidades o de asistencia diaria.
                - generic [ref=e186]:
                  - img [ref=e188]
                  - heading "Sin composicion disponible" [level=3] [ref=e190]
                  - paragraph [ref=e191]: Aun no hay ingresos para comparar.
            - generic [ref=e192]:
              - generic [ref=e193]:
                - generic [ref=e195]:
                  - heading "KPIs de Revision" [level=3] [ref=e196]
                  - paragraph [ref=e197]: Indicadores pensados para lectura administrativa rapida.
                - generic [ref=e198]:
                  - generic [ref=e200]:
                    - generic [ref=e201]:
                      - paragraph [ref=e202]: Ingreso promedio por asistencia
                      - paragraph [ref=e203]: $0.00
                      - paragraph [ref=e204]: Relacion entre ingresos del mes y asistencias registradas.
                    - img [ref=e206]
                  - generic [ref=e209]:
                    - generic [ref=e210]:
                      - paragraph [ref=e211]: Peso del pago diario
                      - paragraph [ref=e212]: 0.0%
                      - paragraph [ref=e213]: Participacion del cobro por asistencia dentro del ingreso total.
                    - img [ref=e215]
                  - generic [ref=e218]:
                    - generic [ref=e219]:
                      - paragraph [ref=e220]: Cobertura vs atletas con asistencia
                      - paragraph [ref=e221]: 0.0%
                      - paragraph [ref=e222]: Que porcentaje de quienes entrenan este mes ya tiene mensualidad vigente.
                    - img [ref=e224]
                  - generic [ref=e227]:
                    - generic [ref=e228]:
                      - paragraph [ref=e229]: Mensualidades vencidas acumuladas
                      - paragraph [ref=e230]: "38"
                      - paragraph [ref=e231]: Total de meses vencidos detectados en la cartera actual.
                    - img [ref=e233]
              - generic [ref=e235]:
                - generic [ref=e237]:
                  - heading "Ranking de Riesgo" [level=3] [ref=e238]
                  - paragraph [ref=e239]: Atletas con mayor deuda estimada y comparativo contra lo que han aportado por pago diario este mes.
                - generic [ref=e241]:
                  - list [ref=e243]:
                    - listitem [ref=e244]:
                      - img "Deuda estimada legend icon" [ref=e245]
                      - text: Deuda estimada
                    - listitem [ref=e247]:
                      - img "Ingreso diario mes legend icon" [ref=e248]
                      - text: Ingreso diario mes
                  - application [ref=e250]:
                    - generic [ref=e256]:
                      - generic [ref=e257]:
                        - generic [ref=e259]: "0"
                        - generic [ref=e261]: "9"
                        - generic [ref=e263]: "18"
                        - generic [ref=e265]: "27"
                        - generic [ref=e267]: "36"
                      - generic [ref=e268]:
                        - generic [ref=e270]: Atleta Pruebas
                        - generic [ref=e272]: E2E0657483d13f1Flow
                        - generic [ref=e274]: E2E0781e6ad9e04Flow
                        - generic [ref=e276]: E2E0b330a5cf926Flow
                        - generic [ref=e278]: E2E0ea2ce01f579Flow
                        - generic [ref=e280]: E2E1efd3b3e0e2cFlow
            - generic [ref=e281]:
              - generic [ref=e283]:
                - heading "Detalle de Mensualidades Vencidas" [level=3] [ref=e284]
                - paragraph [ref=e285]: Tabla paginada para revisar cartera, actividad reciente y aporte por pago diario.
              - generic [ref=e286]:
                - generic [ref=e287]:
                  - img [ref=e288]
                  - paragraph [ref=e290]: Filtros de revision
                - generic [ref=e291]:
                  - generic [ref=e292]:
                    - generic:
                      - img
                    - textbox "Buscar vencidos" [ref=e293]:
                      - /placeholder: Buscar por atleta, ID o fecha...
                  - combobox "Filtrar por categoria" [ref=e294]:
                    - option "Todas las categorias" [selected]
                    - option "Iniciacion hombres"
                    - option "Iniciacion mujeres"
                    - option "Master Hombres"
                    - option "Master mujeres"
                    - option "Perfeccionamiento hombres"
                    - option "Perfeccionamiento mujeres"
                  - combobox "Filtrar por nivel de deuda" [ref=e295]:
                    - option "Todos los niveles" [selected]
                    - option "Critica"
                    - option "Alta"
                    - option "Moderada"
                  - button "Limpiar" [ref=e296] [cursor=pointer]
              - generic [ref=e297]:
                - generic [ref=e300]:
                  - paragraph [ref=e301]: Casos filtrados
                  - paragraph [ref=e302]: "38"
                - generic [ref=e305]:
                  - paragraph [ref=e306]: Deuda filtrada
                  - paragraph [ref=e307]: $1,312.50
                - generic [ref=e310]:
                  - paragraph [ref=e311]: Pago diario filtrado
                  - paragraph [ref=e312]: $0.00
              - table [ref=e314]:
                - rowgroup [ref=e315]:
                  - 'row "Ordenar por Atleta: sin ordenar Ordenar por Categoria: sin ordenar Ultimo pago Ordenar por Cobertura fin: sin ordenar Ordenar por Meses vencidos: sin ordenar Ordenar por Deuda estimada: descendente Ordenar por Asistencias mes: sin ordenar Ordenar por Pagos diarios: sin ordenar Ordenar por Ingreso diario: sin ordenar" [ref=e316]':
                    - 'columnheader "Ordenar por Atleta: sin ordenar" [ref=e317]':
                      - 'button "Ordenar por Atleta: sin ordenar" [ref=e318] [cursor=pointer]':
                        - generic [ref=e319]: Atleta
                        - img [ref=e320]
                    - 'columnheader "Ordenar por Categoria: sin ordenar" [ref=e322]':
                      - 'button "Ordenar por Categoria: sin ordenar" [ref=e323] [cursor=pointer]':
                        - generic [ref=e324]: Categoria
                        - img [ref=e325]
                    - columnheader "Ultimo pago" [ref=e327]
                    - 'columnheader "Ordenar por Cobertura fin: sin ordenar" [ref=e328]':
                      - 'button "Ordenar por Cobertura fin: sin ordenar" [ref=e329] [cursor=pointer]':
                        - generic [ref=e330]: Cobertura fin
                        - img [ref=e331]
                    - 'columnheader "Ordenar por Meses vencidos: sin ordenar" [ref=e333]':
                      - 'button "Ordenar por Meses vencidos: sin ordenar" [ref=e334] [cursor=pointer]':
                        - generic [ref=e335]: Meses vencidos
                        - img [ref=e336]
                    - 'columnheader "Ordenar por Deuda estimada: descendente" [ref=e338]':
                      - 'button "Ordenar por Deuda estimada: descendente" [ref=e339] [cursor=pointer]':
                        - generic [ref=e340]: Deuda estimada
                        - img [ref=e341]
                    - 'columnheader "Ordenar por Asistencias mes: sin ordenar" [ref=e343]':
                      - 'button "Ordenar por Asistencias mes: sin ordenar" [ref=e344] [cursor=pointer]':
                        - generic [ref=e345]: Asistencias mes
                        - img [ref=e346]
                    - 'columnheader "Ordenar por Pagos diarios: sin ordenar" [ref=e348]':
                      - 'button "Ordenar por Pagos diarios: sin ordenar" [ref=e349] [cursor=pointer]':
                        - generic [ref=e350]: Pagos diarios
                        - img [ref=e351]
                    - 'columnheader "Ordenar por Ingreso diario: sin ordenar" [ref=e353]':
                      - 'button "Ordenar por Ingreso diario: sin ordenar" [ref=e354] [cursor=pointer]':
                        - generic [ref=e355]: Ingreso diario
                        - img [ref=e356]
                - rowgroup [ref=e358]:
                  - 'row "Atleta Pruebas ID: eeee0000-0000-4000-8000-000000000001 Iniciacion hombres 2026-10-28 2026-11-26 1 $35.00 0 0 $0.00" [ref=e359]':
                    - 'cell "Atleta Pruebas ID: eeee0000-0000-4000-8000-000000000001" [ref=e360]':
                      - generic [ref=e361]:
                        - paragraph [ref=e362]: Atleta Pruebas
                        - paragraph [ref=e363]: "ID: eeee0000-0000-4000-8000-000000000001"
                    - cell "Iniciacion hombres" [ref=e364]
                    - cell "2026-10-28" [ref=e365]
                    - cell "2026-11-26" [ref=e366]
                    - cell "1" [ref=e367]:
                      - generic [ref=e368]: "1"
                    - cell "$35.00" [ref=e369]
                    - cell "0" [ref=e370]
                    - cell "0" [ref=e371]
                    - cell "$0.00" [ref=e372]
                  - 'row "E2E0657483d13f1 Flow ID: d9b7552e-359e-4aa5-9f05-7010e5eabb03 Iniciacion hombres 2026-10-28 2026-11-27 1 $35.00 0 0 $0.00" [ref=e373]':
                    - 'cell "E2E0657483d13f1 Flow ID: d9b7552e-359e-4aa5-9f05-7010e5eabb03" [ref=e374]':
                      - generic [ref=e375]:
                        - paragraph [ref=e376]: E2E0657483d13f1 Flow
                        - paragraph [ref=e377]: "ID: d9b7552e-359e-4aa5-9f05-7010e5eabb03"
                    - cell "Iniciacion hombres" [ref=e378]
                    - cell "2026-10-28" [ref=e379]
                    - cell "2026-11-27" [ref=e380]
                    - cell "1" [ref=e381]:
                      - generic [ref=e382]: "1"
                    - cell "$35.00" [ref=e383]
                    - cell "0" [ref=e384]
                    - cell "0" [ref=e385]
                    - cell "$0.00" [ref=e386]
                  - 'row "E2E0781e6ad9e04 Flow ID: 68385c02-ebe7-4659-9381-2d39234645f6 Iniciacion hombres 2026-10-28 2026-11-27 1 $35.00 0 0 $0.00" [ref=e387]':
                    - 'cell "E2E0781e6ad9e04 Flow ID: 68385c02-ebe7-4659-9381-2d39234645f6" [ref=e388]':
                      - generic [ref=e389]:
                        - paragraph [ref=e390]: E2E0781e6ad9e04 Flow
                        - paragraph [ref=e391]: "ID: 68385c02-ebe7-4659-9381-2d39234645f6"
                    - cell "Iniciacion hombres" [ref=e392]
                    - cell "2026-10-28" [ref=e393]
                    - cell "2026-11-27" [ref=e394]
                    - cell "1" [ref=e395]:
                      - generic [ref=e396]: "1"
                    - cell "$35.00" [ref=e397]
                    - cell "0" [ref=e398]
                    - cell "0" [ref=e399]
                    - cell "$0.00" [ref=e400]
                  - 'row "E2E0b330a5cf926 Flow ID: 89b84c40-ba1b-47b5-bf9e-e819004ffa38 Iniciacion hombres 2026-10-28 2026-11-27 1 $35.00 0 0 $0.00" [ref=e401]':
                    - 'cell "E2E0b330a5cf926 Flow ID: 89b84c40-ba1b-47b5-bf9e-e819004ffa38" [ref=e402]':
                      - generic [ref=e403]:
                        - paragraph [ref=e404]: E2E0b330a5cf926 Flow
                        - paragraph [ref=e405]: "ID: 89b84c40-ba1b-47b5-bf9e-e819004ffa38"
                    - cell "Iniciacion hombres" [ref=e406]
                    - cell "2026-10-28" [ref=e407]
                    - cell "2026-11-27" [ref=e408]
                    - cell "1" [ref=e409]:
                      - generic [ref=e410]: "1"
                    - cell "$35.00" [ref=e411]
                    - cell "0" [ref=e412]
                    - cell "0" [ref=e413]
                    - cell "$0.00" [ref=e414]
                  - 'row "E2E0ea2ce01f579 Flow ID: 06d635a0-c53e-4f74-af06-e754281a62ec Iniciacion hombres 2026-10-28 2026-11-27 1 $35.00 0 0 $0.00" [ref=e415]':
                    - 'cell "E2E0ea2ce01f579 Flow ID: 06d635a0-c53e-4f74-af06-e754281a62ec" [ref=e416]':
                      - generic [ref=e417]:
                        - paragraph [ref=e418]: E2E0ea2ce01f579 Flow
                        - paragraph [ref=e419]: "ID: 06d635a0-c53e-4f74-af06-e754281a62ec"
                    - cell "Iniciacion hombres" [ref=e420]
                    - cell "2026-10-28" [ref=e421]
                    - cell "2026-11-27" [ref=e422]
                    - cell "1" [ref=e423]:
                      - generic [ref=e424]: "1"
                    - cell "$35.00" [ref=e425]
                    - cell "0" [ref=e426]
                    - cell "0" [ref=e427]
                    - cell "$0.00" [ref=e428]
                  - 'row "E2E1efd3b3e0e2c Flow ID: 242b1683-90fc-40a8-bb3f-fd72785a4e80 Iniciacion hombres 2026-10-28 2026-11-27 1 $35.00 0 0 $0.00" [ref=e429]':
                    - 'cell "E2E1efd3b3e0e2c Flow ID: 242b1683-90fc-40a8-bb3f-fd72785a4e80" [ref=e430]':
                      - generic [ref=e431]:
                        - paragraph [ref=e432]: E2E1efd3b3e0e2c Flow
                        - paragraph [ref=e433]: "ID: 242b1683-90fc-40a8-bb3f-fd72785a4e80"
                    - cell "Iniciacion hombres" [ref=e434]
                    - cell "2026-10-28" [ref=e435]
                    - cell "2026-11-27" [ref=e436]
                    - cell "1" [ref=e437]:
                      - generic [ref=e438]: "1"
                    - cell "$35.00" [ref=e439]
                    - cell "0" [ref=e440]
                    - cell "0" [ref=e441]
                    - cell "$0.00" [ref=e442]
                  - 'row "E2E334fd6c525ce Flow ID: c8b97b41-8844-4611-b441-2540baf554c0 Iniciacion hombres 2026-10-28 2026-11-27 1 $35.00 0 0 $0.00" [ref=e443]':
                    - 'cell "E2E334fd6c525ce Flow ID: c8b97b41-8844-4611-b441-2540baf554c0" [ref=e444]':
                      - generic [ref=e445]:
                        - paragraph [ref=e446]: E2E334fd6c525ce Flow
                        - paragraph [ref=e447]: "ID: c8b97b41-8844-4611-b441-2540baf554c0"
                    - cell "Iniciacion hombres" [ref=e448]
                    - cell "2026-10-28" [ref=e449]
                    - cell "2026-11-27" [ref=e450]
                    - cell "1" [ref=e451]:
                      - generic [ref=e452]: "1"
                    - cell "$35.00" [ref=e453]
                    - cell "0" [ref=e454]
                    - cell "0" [ref=e455]
                    - cell "$0.00" [ref=e456]
                  - 'row "E2E33ca3f7b1d56 Flow ID: 27ed4cb9-4eac-4601-829d-d1a35e4e7a9a Iniciacion hombres 2026-10-28 2026-11-27 1 $35.00 0 0 $0.00" [ref=e457]':
                    - 'cell "E2E33ca3f7b1d56 Flow ID: 27ed4cb9-4eac-4601-829d-d1a35e4e7a9a" [ref=e458]':
                      - generic [ref=e459]:
                        - paragraph [ref=e460]: E2E33ca3f7b1d56 Flow
                        - paragraph [ref=e461]: "ID: 27ed4cb9-4eac-4601-829d-d1a35e4e7a9a"
                    - cell "Iniciacion hombres" [ref=e462]
                    - cell "2026-10-28" [ref=e463]
                    - cell "2026-11-27" [ref=e464]
                    - cell "1" [ref=e465]:
                      - generic [ref=e466]: "1"
                    - cell "$35.00" [ref=e467]
                    - cell "0" [ref=e468]
                    - cell "0" [ref=e469]
                    - cell "$0.00" [ref=e470]
              - generic [ref=e471]:
                - generic [ref=e472]:
                  - text: Pagina
                  - strong [ref=e473]: "1"
                  - text: de
                  - strong [ref=e474]: "5"
                - generic [ref=e475]:
                  - button "Anterior" [disabled]
                  - button "Siguiente" [ref=e476] [cursor=pointer]
          - button "Abrir guia del panel" [ref=e477] [cursor=pointer]:
            - img [ref=e478]
  - generic [ref=e480]: Atleta Pruebas
```

# Test source

```ts
  1  | const { test, expect } = require('@playwright/test');
  2  | const { openAdminSection, loginAsAdmin } = require('./helpers/adminNavigation');
  3  | 
  4  | test('admin: every module opens without a JavaScript crash', async ({ page }) => {
  5  |   test.skip(!process.env.E2E_ADMIN_EMAIL || !process.env.E2E_ADMIN_PASSWORD, 'Admin credentials required');
  6  |   test.setTimeout(120_000);
  7  |   const errors = [];
  8  |   page.on('pageerror', (error) => errors.push(error.message));
  9  |   await loginAsAdmin(page);
  10 | 
  11 |   for (const [section, heading] of [
  12 |     ['dashboard', /resumen del club/i],
  13 |     ['reportes', /reportes/i],
  14 |     ['revision-financiera', /financiera/i],
  15 |     ['usuarios', /gesti[oó]n de usuarios/i],
  16 |     ['pagos', /gesti[oó]n de pagos/i],
  17 |     ['asistencias', /control de asistencias/i],
  18 |     ['horarios', /gesti[oó]n de horarios/i],
  19 |     ['tests-fisicos', /tests f[ií]sicos/i],
  20 |     ['anuncios', /anuncios/i],
  21 |     ['gamificacion', /gamificaci[oó]n/i],
  22 |     ['configuracion', /perfil|configuraci[oó]n/i],
  23 |   ]) {
  24 |     await test.step(section, async () => {
  25 |       await openAdminSection(page, section);
  26 |       await expect(page.getByRole('main').getByRole('heading', { name: heading }).first()).toBeVisible();
> 27 |       expect(errors, `JavaScript errors after opening ${section}`).toEqual([]);
     |                                                                    ^ Error: JavaScript errors after opening revision-financiera
  28 |     });
  29 |   }
  30 | });
  31 | 
```