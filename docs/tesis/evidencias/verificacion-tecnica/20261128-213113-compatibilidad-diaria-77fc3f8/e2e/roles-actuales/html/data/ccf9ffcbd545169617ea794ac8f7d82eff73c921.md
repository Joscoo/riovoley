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
+ Received  + 5

- Array []
+ Array [
+   "/127.0.0.1:55321/rest/v1/users?select=*&id=in.%28927b2d4f-733d-4bd6-9677-18fe26244f7d%2C6f1db1c2-0552-4310-b583-55ee736f93c5%2C398767bd-3cb8-4844-bd34-4228f391b132%2C9578fe6e-915f-4cca-9fff-4896a42925af%2C00644550-de5d-4739-88c5-bc26efd8b9fc%2Cd88424a8-42b0-4d12-8eef-00708312e559%2C14f05fbc-ec06-4e21-99e0-971ffb872656%2C66eaa9aa-7bdc-4c77-8d54-41fa03eb275d%2C3130a46f-cb16-4904-a214-a088f3f2cc3c%2Ca545b642-db85-4938-b6ae-c91b46d52e29%2C9786bd21-9bb5-46e8-9498-eebd8e10b109%2C99718d89-5649-473d-ac70-0aa...%2Cf208e0a2-a9c2-4a4c-b52d-644f63933593%2C393da725-f435-42d6-b604-888d39fdae42%2C46b55696-a344-49f0-a617-d4e90a907414%2C54de0b8b-350d-4130-b9ae-0a7ec40cc45d%2C19713713-b878-43fe-a57d-3b57091f27b7%2C61d8598d-efb4-4228-9f3e-cd610fee40b9%2C4a403eeb-d3cb-4944-b28b-362a21b9325c%2Ce8037c75-eca6-4a98-ae8b-01e5af7c1085%2Ce3f727bb-70b8-4a17-879a-a8bd05076660%2C196ffe15-baa2-4714-8f6b-7e515369a288%2C549b0c3b-10f5-4cdd-b0f4-9cc1b0789a8a%2Cea9167e2-bd00-40a9-a336-aa35dce8730b%2C0da9a2a6-f070-4ba2-bb33-f0424ff42ab3%29 due to access control checks.",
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
                        - generic [ref=e167]: nov 2026
                      - generic [ref=e168]:
                        - generic [ref=e170]: "0"
                        - generic [ref=e172]: "850"
                        - generic [ref=e174]: "1700"
                        - generic [ref=e176]: "2550"
                        - generic [ref=e178]: "3400"
              - generic [ref=e179]:
                - generic [ref=e181]:
                  - heading "Mix de Ingresos" [level=3] [ref=e182]
                  - paragraph [ref=e183]: Lectura rapida para ver si el flujo depende mas de mensualidades o de asistencia diaria.
                - generic [ref=e184]:
                  - img [ref=e186]
                  - heading "Sin composicion disponible" [level=3] [ref=e188]
                  - paragraph [ref=e189]: Aun no hay ingresos para comparar.
            - generic [ref=e190]:
              - generic [ref=e191]:
                - generic [ref=e193]:
                  - heading "KPIs de Revision" [level=3] [ref=e194]
                  - paragraph [ref=e195]: Indicadores pensados para lectura administrativa rapida.
                - generic [ref=e196]:
                  - generic [ref=e198]:
                    - generic [ref=e199]:
                      - paragraph [ref=e200]: Ingreso promedio por asistencia
                      - paragraph [ref=e201]: $0.00
                      - paragraph [ref=e202]: Relacion entre ingresos del mes y asistencias registradas.
                    - img [ref=e204]
                  - generic [ref=e207]:
                    - generic [ref=e208]:
                      - paragraph [ref=e209]: Peso del pago diario
                      - paragraph [ref=e210]: 0.0%
                      - paragraph [ref=e211]: Participacion del cobro por asistencia dentro del ingreso total.
                    - img [ref=e213]
                  - generic [ref=e216]:
                    - generic [ref=e217]:
                      - paragraph [ref=e218]: Cobertura vs atletas con asistencia
                      - paragraph [ref=e219]: 0.0%
                      - paragraph [ref=e220]: Que porcentaje de quienes entrenan este mes ya tiene mensualidad vigente.
                    - img [ref=e222]
                  - generic [ref=e225]:
                    - generic [ref=e226]:
                      - paragraph [ref=e227]: Mensualidades vencidas acumuladas
                      - paragraph [ref=e228]: "38"
                      - paragraph [ref=e229]: Total de meses vencidos detectados en la cartera actual.
                    - img [ref=e231]
              - generic [ref=e233]:
                - generic [ref=e235]:
                  - heading "Ranking de Riesgo" [level=3] [ref=e236]
                  - paragraph [ref=e237]: Atletas con mayor deuda estimada y comparativo contra lo que han aportado por pago diario este mes.
                - generic [ref=e239]:
                  - list [ref=e241]:
                    - listitem [ref=e242]:
                      - img "Deuda estimada legend icon" [ref=e243]
                      - text: Deuda estimada
                    - listitem [ref=e245]:
                      - img "Ingreso diario mes legend icon" [ref=e246]
                      - text: Ingreso diario mes
                  - application [ref=e248]:
                    - generic [ref=e254]:
                      - generic [ref=e255]:
                        - generic [ref=e257]: "0"
                        - generic [ref=e259]: "9"
                        - generic [ref=e261]: "18"
                        - generic [ref=e263]: "27"
                        - generic [ref=e265]: "36"
                      - generic [ref=e266]:
                        - generic [ref=e268]: Atleta Pruebas
                        - generic [ref=e270]: E2E0657483d13f1Flow
                        - generic [ref=e272]: E2E0781e6ad9e04Flow
                        - generic [ref=e274]: E2E0b330a5cf926Flow
                        - generic [ref=e276]: E2E0ea2ce01f579Flow
                        - generic [ref=e278]: E2E1efd3b3e0e2cFlow
            - generic [ref=e279]:
              - generic [ref=e281]:
                - heading "Detalle de Mensualidades Vencidas" [level=3] [ref=e282]
                - paragraph [ref=e283]: Tabla paginada para revisar cartera, actividad reciente y aporte por pago diario.
              - generic [ref=e284]:
                - generic [ref=e285]:
                  - img [ref=e286]
                  - paragraph [ref=e288]: Filtros de revision
                - generic [ref=e289]:
                  - generic [ref=e290]:
                    - generic:
                      - img
                    - textbox "Buscar vencidos" [ref=e291]:
                      - /placeholder: Buscar por atleta, ID o fecha...
                  - combobox "Filtrar por categoria" [ref=e292]:
                    - option "Todas las categorias" [selected]
                    - option "Iniciacion hombres"
                    - option "Iniciacion mujeres"
                    - option "Master Hombres"
                    - option "Master mujeres"
                    - option "Perfeccionamiento hombres"
                    - option "Perfeccionamiento mujeres"
                  - combobox "Filtrar por nivel de deuda" [ref=e293]:
                    - option "Todos los niveles" [selected]
                    - option "Critica"
                    - option "Alta"
                    - option "Moderada"
                  - button "Limpiar" [ref=e294] [cursor=pointer]
              - generic [ref=e295]:
                - generic [ref=e298]:
                  - paragraph [ref=e299]: Casos filtrados
                  - paragraph [ref=e300]: "38"
                - generic [ref=e303]:
                  - paragraph [ref=e304]: Deuda filtrada
                  - paragraph [ref=e305]: $1,312.50
                - generic [ref=e308]:
                  - paragraph [ref=e309]: Pago diario filtrado
                  - paragraph [ref=e310]: $0.00
              - table [ref=e312]:
                - rowgroup [ref=e313]:
                  - 'row "Atleta Atleta Pruebas ID: eeee0000-0000-4000-8000-000000000001 Categoria Iniciacion hombres Ultimo pago 2026-10-28 Cobertura fin 2026-11-26 Meses vencidos 1 Deuda estimada $35.00 Asistencias mes 0 Pagos diarios 0 Ingreso diario $0.00" [ref=e314]':
                    - 'cell "Atleta Atleta Pruebas ID: eeee0000-0000-4000-8000-000000000001" [ref=e315]':
                      - text: Atleta
                      - generic [ref=e316]:
                        - paragraph [ref=e317]: Atleta Pruebas
                        - paragraph [ref=e318]: "ID: eeee0000-0000-4000-8000-000000000001"
                    - cell "Categoria Iniciacion hombres" [ref=e319]
                    - cell "Ultimo pago 2026-10-28" [ref=e320]
                    - cell "Cobertura fin 2026-11-26" [ref=e321]
                    - cell "Meses vencidos 1" [ref=e322]:
                      - text: Meses vencidos
                      - generic [ref=e323]: "1"
                    - cell "Deuda estimada $35.00" [ref=e324]
                    - cell "Asistencias mes 0" [ref=e325]
                    - cell "Pagos diarios 0" [ref=e326]
                    - cell "Ingreso diario $0.00" [ref=e327]
                  - 'row "Atleta E2E0657483d13f1 Flow ID: d9b7552e-359e-4aa5-9f05-7010e5eabb03 Categoria Iniciacion hombres Ultimo pago 2026-10-28 Cobertura fin 2026-11-27 Meses vencidos 1 Deuda estimada $35.00 Asistencias mes 0 Pagos diarios 0 Ingreso diario $0.00" [ref=e328]':
                    - 'cell "Atleta E2E0657483d13f1 Flow ID: d9b7552e-359e-4aa5-9f05-7010e5eabb03" [ref=e329]':
                      - text: Atleta
                      - generic [ref=e330]:
                        - paragraph [ref=e331]: E2E0657483d13f1 Flow
                        - paragraph [ref=e332]: "ID: d9b7552e-359e-4aa5-9f05-7010e5eabb03"
                    - cell "Categoria Iniciacion hombres" [ref=e333]
                    - cell "Ultimo pago 2026-10-28" [ref=e334]
                    - cell "Cobertura fin 2026-11-27" [ref=e335]
                    - cell "Meses vencidos 1" [ref=e336]:
                      - text: Meses vencidos
                      - generic [ref=e337]: "1"
                    - cell "Deuda estimada $35.00" [ref=e338]
                    - cell "Asistencias mes 0" [ref=e339]
                    - cell "Pagos diarios 0" [ref=e340]
                    - cell "Ingreso diario $0.00" [ref=e341]
                  - 'row "Atleta E2E0781e6ad9e04 Flow ID: 68385c02-ebe7-4659-9381-2d39234645f6 Categoria Iniciacion hombres Ultimo pago 2026-10-28 Cobertura fin 2026-11-27 Meses vencidos 1 Deuda estimada $35.00 Asistencias mes 0 Pagos diarios 0 Ingreso diario $0.00" [ref=e342]':
                    - 'cell "Atleta E2E0781e6ad9e04 Flow ID: 68385c02-ebe7-4659-9381-2d39234645f6" [ref=e343]':
                      - text: Atleta
                      - generic [ref=e344]:
                        - paragraph [ref=e345]: E2E0781e6ad9e04 Flow
                        - paragraph [ref=e346]: "ID: 68385c02-ebe7-4659-9381-2d39234645f6"
                    - cell "Categoria Iniciacion hombres" [ref=e347]
                    - cell "Ultimo pago 2026-10-28" [ref=e348]
                    - cell "Cobertura fin 2026-11-27" [ref=e349]
                    - cell "Meses vencidos 1" [ref=e350]:
                      - text: Meses vencidos
                      - generic [ref=e351]: "1"
                    - cell "Deuda estimada $35.00" [ref=e352]
                    - cell "Asistencias mes 0" [ref=e353]
                    - cell "Pagos diarios 0" [ref=e354]
                    - cell "Ingreso diario $0.00" [ref=e355]
                  - 'row "Atleta E2E0b330a5cf926 Flow ID: 89b84c40-ba1b-47b5-bf9e-e819004ffa38 Categoria Iniciacion hombres Ultimo pago 2026-10-28 Cobertura fin 2026-11-27 Meses vencidos 1 Deuda estimada $35.00 Asistencias mes 0 Pagos diarios 0 Ingreso diario $0.00" [ref=e356]':
                    - 'cell "Atleta E2E0b330a5cf926 Flow ID: 89b84c40-ba1b-47b5-bf9e-e819004ffa38" [ref=e357]':
                      - text: Atleta
                      - generic [ref=e358]:
                        - paragraph [ref=e359]: E2E0b330a5cf926 Flow
                        - paragraph [ref=e360]: "ID: 89b84c40-ba1b-47b5-bf9e-e819004ffa38"
                    - cell "Categoria Iniciacion hombres" [ref=e361]
                    - cell "Ultimo pago 2026-10-28" [ref=e362]
                    - cell "Cobertura fin 2026-11-27" [ref=e363]
                    - cell "Meses vencidos 1" [ref=e364]:
                      - text: Meses vencidos
                      - generic [ref=e365]: "1"
                    - cell "Deuda estimada $35.00" [ref=e366]
                    - cell "Asistencias mes 0" [ref=e367]
                    - cell "Pagos diarios 0" [ref=e368]
                    - cell "Ingreso diario $0.00" [ref=e369]
                  - 'row "Atleta E2E0ea2ce01f579 Flow ID: 06d635a0-c53e-4f74-af06-e754281a62ec Categoria Iniciacion hombres Ultimo pago 2026-10-28 Cobertura fin 2026-11-27 Meses vencidos 1 Deuda estimada $35.00 Asistencias mes 0 Pagos diarios 0 Ingreso diario $0.00" [ref=e370]':
                    - 'cell "Atleta E2E0ea2ce01f579 Flow ID: 06d635a0-c53e-4f74-af06-e754281a62ec" [ref=e371]':
                      - text: Atleta
                      - generic [ref=e372]:
                        - paragraph [ref=e373]: E2E0ea2ce01f579 Flow
                        - paragraph [ref=e374]: "ID: 06d635a0-c53e-4f74-af06-e754281a62ec"
                    - cell "Categoria Iniciacion hombres" [ref=e375]
                    - cell "Ultimo pago 2026-10-28" [ref=e376]
                    - cell "Cobertura fin 2026-11-27" [ref=e377]
                    - cell "Meses vencidos 1" [ref=e378]:
                      - text: Meses vencidos
                      - generic [ref=e379]: "1"
                    - cell "Deuda estimada $35.00" [ref=e380]
                    - cell "Asistencias mes 0" [ref=e381]
                    - cell "Pagos diarios 0" [ref=e382]
                    - cell "Ingreso diario $0.00" [ref=e383]
                  - 'row "Atleta E2E1efd3b3e0e2c Flow ID: 242b1683-90fc-40a8-bb3f-fd72785a4e80 Categoria Iniciacion hombres Ultimo pago 2026-10-28 Cobertura fin 2026-11-27 Meses vencidos 1 Deuda estimada $35.00 Asistencias mes 0 Pagos diarios 0 Ingreso diario $0.00" [ref=e384]':
                    - 'cell "Atleta E2E1efd3b3e0e2c Flow ID: 242b1683-90fc-40a8-bb3f-fd72785a4e80" [ref=e385]':
                      - text: Atleta
                      - generic [ref=e386]:
                        - paragraph [ref=e387]: E2E1efd3b3e0e2c Flow
                        - paragraph [ref=e388]: "ID: 242b1683-90fc-40a8-bb3f-fd72785a4e80"
                    - cell "Categoria Iniciacion hombres" [ref=e389]
                    - cell "Ultimo pago 2026-10-28" [ref=e390]
                    - cell "Cobertura fin 2026-11-27" [ref=e391]
                    - cell "Meses vencidos 1" [ref=e392]:
                      - text: Meses vencidos
                      - generic [ref=e393]: "1"
                    - cell "Deuda estimada $35.00" [ref=e394]
                    - cell "Asistencias mes 0" [ref=e395]
                    - cell "Pagos diarios 0" [ref=e396]
                    - cell "Ingreso diario $0.00" [ref=e397]
                  - 'row "Atleta E2E334fd6c525ce Flow ID: c8b97b41-8844-4611-b441-2540baf554c0 Categoria Iniciacion hombres Ultimo pago 2026-10-28 Cobertura fin 2026-11-27 Meses vencidos 1 Deuda estimada $35.00 Asistencias mes 0 Pagos diarios 0 Ingreso diario $0.00" [ref=e398]':
                    - 'cell "Atleta E2E334fd6c525ce Flow ID: c8b97b41-8844-4611-b441-2540baf554c0" [ref=e399]':
                      - text: Atleta
                      - generic [ref=e400]:
                        - paragraph [ref=e401]: E2E334fd6c525ce Flow
                        - paragraph [ref=e402]: "ID: c8b97b41-8844-4611-b441-2540baf554c0"
                    - cell "Categoria Iniciacion hombres" [ref=e403]
                    - cell "Ultimo pago 2026-10-28" [ref=e404]
                    - cell "Cobertura fin 2026-11-27" [ref=e405]
                    - cell "Meses vencidos 1" [ref=e406]:
                      - text: Meses vencidos
                      - generic [ref=e407]: "1"
                    - cell "Deuda estimada $35.00" [ref=e408]
                    - cell "Asistencias mes 0" [ref=e409]
                    - cell "Pagos diarios 0" [ref=e410]
                    - cell "Ingreso diario $0.00" [ref=e411]
                  - 'row "Atleta E2E33ca3f7b1d56 Flow ID: 27ed4cb9-4eac-4601-829d-d1a35e4e7a9a Categoria Iniciacion hombres Ultimo pago 2026-10-28 Cobertura fin 2026-11-27 Meses vencidos 1 Deuda estimada $35.00 Asistencias mes 0 Pagos diarios 0 Ingreso diario $0.00" [ref=e412]':
                    - 'cell "Atleta E2E33ca3f7b1d56 Flow ID: 27ed4cb9-4eac-4601-829d-d1a35e4e7a9a" [ref=e413]':
                      - text: Atleta
                      - generic [ref=e414]:
                        - paragraph [ref=e415]: E2E33ca3f7b1d56 Flow
                        - paragraph [ref=e416]: "ID: 27ed4cb9-4eac-4601-829d-d1a35e4e7a9a"
                    - cell "Categoria Iniciacion hombres" [ref=e417]
                    - cell "Ultimo pago 2026-10-28" [ref=e418]
                    - cell "Cobertura fin 2026-11-27" [ref=e419]
                    - cell "Meses vencidos 1" [ref=e420]:
                      - text: Meses vencidos
                      - generic [ref=e421]: "1"
                    - cell "Deuda estimada $35.00" [ref=e422]
                    - cell "Asistencias mes 0" [ref=e423]
                    - cell "Pagos diarios 0" [ref=e424]
                    - cell "Ingreso diario $0.00" [ref=e425]
              - generic [ref=e426]:
                - generic [ref=e427]:
                  - text: Pagina
                  - strong [ref=e428]: "1"
                  - text: de
                  - strong [ref=e429]: "5"
                - generic [ref=e430]:
                  - button "Anterior" [disabled]
                  - button "Siguiente" [ref=e431] [cursor=pointer]
          - button "Abrir guia del panel" [ref=e432] [cursor=pointer]:
            - img [ref=e433]
  - generic [ref=e435]: Atleta Pruebas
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