# Compatibilidad de recompensa diaria — plan de ensayo

Objetivo: cerrar la incompatibilidad diaria del paquete restrictivo con la RPC INVOKER actual y las dos peticiones del cliente anterior, sin aplicar cambios institucionales.

Arquitectura: clon del laboratorio de esquema institucional con datos exclusivamente sintéticos; PostgREST en el espacio de red del PostgreSQL local, HTTP accesible solo dentro de ese contenedor por loopback. Adaptador de inserción sobre la vista XP y operación canónica acotada en esquema privado. El upsert sobre la vista de estado conserva su actualización automática. La recompensa debe ser atómica, idempotente y determinada por el servidor. La elevación privada, si resulta necesaria, debe comprobar auth.uid(), actividad y rol; nunca aceptar actor, día o cantidad del cliente.

No es un paquete listo para producción. Se mantienen los cuatro SQL originales y sus huellas. El resto de escrituras derivadas de clientes antiguos requiere su propio cierre. El retorno se ensaya en el clon antes de eliminar únicamente recursos de esta ejecución.

- [ ] Crear arnés con guardas de destino, marcador, fuentes, actor sintético, HTTP y limpieza; registrar comandos y códigos.
- [ ] Ejecutar RED con RPC actual y políticas restrictivas V1, separando errores del arnés de fallos de autorización/contrato.
- [ ] Implementar SQL local: operación canónica privada, RPC envolvente INVOKER, estado de legado acotado y adaptación INSERT XP que conserve retorno singular.
- [ ] Ejecutar GREEN: legado/nuevo/interrupción/duplicados/concurrencia/manipulación/ajenos/anónimo/suspendido/personal y cambios de día del servidor.
- [ ] Ensayar retorno y comparar catálogo/datos; conservar secuencias sin reiniciarlas.
- [ ] Ejecutar contratos existentes apropiados y revisar la elevación, vistas, RLS y rutas no diarias.
- [ ] Generar informe, matriz, propuesta académica y sello con resultados reales y límites. Registrar pendientes de producción restantes.

Revisión prioritaria: suplantación del student_id, metadata/fecha/cantidad manipuladas, trigger recursivo, concurrencia entre estado y ledger, escalamiento por SECURITY DEFINER, cambios de semántica INSERT/UPDATE/DELETE de personal y limpieza tras fallo parcial.
