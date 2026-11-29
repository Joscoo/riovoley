# Persistencia de dispositivos y requisito de producción

Autorización actual del usuario: continuar los pendientes y aplicar a producción cuando terminen. Sustituye la falta de autorización descrita en expedientes anteriores; no elimina los requisitos técnicos ni la exclusión de solicitudes/generación de claves.

1. Ejecutar el handler original de dispositivos con Auth, PostgREST y PostgreSQL locales reales. Usar las dos fixtures existentes y registros sintéticos con un prefijo exclusivo; no contactar proveedores.
2. Comprobar alta, actualización, rotación, desactivación, separación entre propietarios y carrera concurrente. Guardar RED antes de corregir cualquier defecto real. No atribuir persistencia a un repositorio simulado.
3. Corregir solo los defectos demostrados. Mantener la propiedad del token frente a conflicto concurrente, sin migraciones ni cambios de permisos para resolver la prueba.
4. Ejecutar GREEN, contratos y tipos, preparar candidato privado actualizado, revisar y sellar evidencias. Eliminar únicamente filas sintéticas propias de esta ejecución; no reiniciar secuencias.
5. Registrar autorización condicional y gate técnico. Respaldo al corte, restauración verificada y cobertura/control gestionados siguen siendo requisitos. No ejecutar los SQL locales de barrera en Cloud ni modificar marcadores para forzar aprobación.

Decisión: conservar el backend público basado en vistas y probar su comportamiento real antes de modificarlo. La selección de herramientas permanece en React/Supabase/Capacitor; no se cambia arquitectura.
