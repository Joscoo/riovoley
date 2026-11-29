# Pendientes de producción al cierre de esta ejecución

Fecha: 29 de noviembre de 2026. La autorización previa para aplicar el cambio al terminar sigue vigente. Esta ejecución no modifica producción.

| Elemento | Estado comprobado | Trabajo pendiente |
| --- | --- | --- |
| Correcciones de consultas y paneles | Jest 453/453; Playwright público 133/133 y por rol 126/126 | Subir el candidato revisado a la rama de trabajo y comprobar su CI. Esto no equivale a desplegarlo en producción. |
| Compilación y ejecución Android | APK debug firmado, 66 archivos web coincidentes y 13/13 controles WebView en emulador local | No se distribuye este APK de laboratorio: apunta al backend descartable. Una versión institucional requiere su configuración de producción y firma correspondiente. |
| Compatibilidad diaria SQL | 30/30 controles en clones sintéticos; retorno y limpieza comprobados | Integrar la propuesta con el paquete completo de transición, revisar las demás escrituras derivadas de clientes anteriores y ensayar el conjunto. No aplicar solo este SQL de laboratorio. |
| Catálogo institucional | RLS activo en ambas tablas; RPC diaria INVOKER; seis grupos superpuestos de avisos | Resolver cada aviso según su función y privilegios efectivos. La corrección y actualización de PostgreSQL deben coordinarse con la transición y su retorno. |
| Respaldo al corte | Existen antecedentes de copias y restauraciones de fechas anteriores | Obtener y comprobar una copia vigente de PostgreSQL y Storage antes de la transición. Los antecedentes históricos no acreditan recuperación al momento del cambio. |
| Correo y push | Excluidos por la decisión del titular de evitar trabajo con claves | No se acredita entrega ni configuración completa de Resend/FCM. No se solicitan nuevas credenciales en esta ejecución. |

Las cifras y el alcance se sustentan en el [informe técnico](INFORME_VERIFICACION_TECNICA.md), la [matriz](MATRIZ_VERIFICACIONES_TESIS.md) y los [resultados automatizados](RESULTADOS_AUTOMATIZADOS.json). La propuesta para el capítulo IV es [un texto sujeto a revisión académica](RESULTADOS_PARA_TESIS_4_5.md).

La auditoría inicial dispone de evidencias de pruebas, integración local, compilación web y Android, ejecución nativa y seguridad. Sus limitaciones están documentadas. La preparación integral de producción es un trabajo adicional que permanece abierto; no se expresa como un porcentaje que mezcle estos dos alcances.
