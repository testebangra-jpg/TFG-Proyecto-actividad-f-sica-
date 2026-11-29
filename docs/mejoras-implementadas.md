# ARAFIT: mejoras realizadas y próximos pasos

## Guion para presentar el estado del proyecto

### Para empezar

> En esta iteración he incorporado varias mejoras para que ARAFIT sea más fácil de configurar y utilizar. He trabajado en el catálogo de pruebas, la carga de datos, la visualización de los resultados y la búsqueda de centros. También he separado las pruebas básicas de las avanzadas, pensando en que no todos los centros tienen los mismos recursos.
>
> Para seguir avanzando, hay algunas decisiones que necesitamos tomar con el equipo investigador, sobre todo en lo relativo a las referencias científicas, el traslado de escolares y el acceso con una identidad real.

## Mejoras implementadas

### 1. Catálogo de pruebas editable

Ahora se puede editar una prueba desde el panel de administración, además de crearla. El formulario muestra sus valores actuales y permite modificar datos como el nombre, la unidad, los rangos, las alertas y el nivel. La clave interna de cada prueba no se puede cambiar.

**Qué aporta:** facilita mantener el catálogo actualizado sin tener que modificar los datos directamente.

### 2. Pruebas básicas y avanzadas

Cada prueba se puede clasificar como básica o avanzada. Esa clasificación aparece en el panel de administración y también se utiliza para agrupar las opciones durante la captura.

Como propuesta inicial, peso, talla, salto horizontal, flexión de tronco e IMC están en el nivel básico; perímetro de cintura, dinamometría manual y test de 20 metros están en el avanzado.

**Qué aporta:** cada centro puede organizar la recogida de medidas según los recursos de los que dispone. La clasificación actual es una propuesta y se puede revisar con el equipo investigador.

### 3. Importación de registros desde CSV

El panel de administración incluye una pestaña para importar un fichero CSV. La aplicación comprueba cada fila —por ejemplo, que el escolar y la prueba existan, que el valor sea numérico y que la fecha sea válida— y presenta un resumen de registros importados y rechazados, con el motivo de cada rechazo.

La importación también calcula los indicadores correspondientes y se reserva al perfil de administración.

**Qué aporta:** permite incorporar varios registros de una vez y detectar errores antes de dar la carga por válida.

### 4. Gráfica de evolución del percentil

Cuando hay al menos dos mediciones con percentil, el informe muestra una gráfica de evolución. Incluye las fechas, una escala de percentiles y una referencia visual en el percentil 50. Se conserva también el texto del informe como alternativa accesible.

**Qué aporta:** hace más fácil ver de un vistazo cómo han cambiado los resultados a lo largo del tiempo.

### 5. Aviso para valores fuera de rango

En los informes, los valores marcados como fuera del rango esperado se distinguen con un indicador visual y una explicación al pasar sobre él.

**Qué aporta:** ayuda a localizar mediciones que conviene revisar. El aviso señala un dato que merece atención; no sustituye la interpretación profesional.

### 6. Búsqueda de centros

En la gestión de centros se puede filtrar por código, nombre o localidad.

**Qué aporta:** permite encontrar un centro más rápidamente cuando la lista crece.

### 7. Formularios reutilizables

El formulario común de la aplicación admite valores precargados y campos de selección. Esto permite reutilizarlo tanto para crear elementos como para editar los que ya existen.

**Qué aporta:** mantiene una experiencia más coherente y evita repetir formularios para tareas parecidas.

### 8. Historial académico y traslados entre centros

Se ha implementado un sistema de matrículas que conserva el historial completo de cada escolar a lo largo de distintos cursos y centros. Cada vez que un escolar se crea, cambia de grupo o se trasfiere a otro centro, se registra una matrícula con fechas de alta y baja.

**Nuevos endpoints:**
- `POST /escolares/:id/cambiar-grupo` — promoción de curso o cambio de sección dentro del mismo centro.
- `POST /escolares/:id/transferir` — traslado a otro centro y grupo, conservando todo el historial.
- `GET /escolares/:id/historial` — consulta del historial de matrículas con centro, grupo y curso escolar.

**Cambios en informes:** el informe individual incluye ahora una sección de historial académico cuando el escolar ha tenido más de una matrícula (cambio de grupo o de centro). También aparece en el PDF.

**Qué aporta:** cuando un niño pasa de curso o se cambia de colegio, sus datos de mediciones se conservan vinculados a su historial. Se puede ver en qué centro y grupo estaba en cada momento, y todas las mediciones anteriores siguen disponibles en sus informes.

### 9. Asignación de grupos al profesorado

Ahora cada docente se puede vincular a uno o varios grupos del centro. El profesorado solo ve los escolares, grupos e informes de los grupos que tiene asignados.

**Nuevos endpoints:**
- `POST /docentes/:id/grupos` — asigna una lista de grupos a un docente (perfil dirección).
- `GET /docentes` — ahora devuelve también el campo `grupos` con los IDs asignados.

**Cambios en la interfaz:** en la pestaña «Docentes» aparece una columna con los grupos asignados y un botón «Grupos» para abrir un selector con casillas de verificación.

**Qué aporta:** un profesor solo puede ver y medir a los alumnos de sus grupos, no a todos los del centro. La dirección del centro puede gestionar estas asignaciones.

### 10. Proyectos de investigación

Se ha implementado el concepto de proyecto de investigación con gestión completa. Un proyecto tiene nombre, descripción, fechas de inicio y fin, centros asociados e investigadores asignados.

**Nuevos endpoints:**
- `GET /proyectos` — lista de proyectos activos.
- `GET /proyectos/:id` — detalle con centros e investigadores asignados.
- `POST /proyectos` — crear proyecto (perfil admin).
- `PUT /proyectos/:id` — editar proyecto.
- `POST /proyectos/:id/baja` — desactivar proyecto.
- `POST /proyectos/:id/centros` — asignar centros al proyecto.
- `POST /proyectos/:id/investigadores` — asignar investigadores al proyecto.

**Cambios en la interfaz:** nueva pestaña «Proyectos» en el panel de administración técnica para crear, ver y dar de baja proyectos.

**Qué aporta:** permite organizar la actividad investigadora por proyectos, vincular centros e investigadores, y mantener un registro de los proyectos activos y finalizados. El perfil de investigación puede consultar los proyectos en los que participa.

### 11. Despliegue con Docker Compose

Se incluyen los ficheros `Dockerfile`, `Dockerfile.web`, `docker-compose.yml` y `nginx.conf` para desplegar la aplicación completa en contenedores.

- El servicio `api` ejecuta el servidor NestJS con SQLite.
- El servicio `web` sirve el frontend estático con nginx y hace proxy de `/api/` al servidor.
- Los datos se persisten en un volumen Docker.
- El contenedor del API ejecuta con un usuario no-root por seguridad.

**Para desplegar:**
```bash
ARAFIT_TOKEN_SECRET=... ARAFIT_ID_KEY=... docker compose up --build
```
La aplicación queda disponible en el puerto 8080 (configurable con `ARAFIT_PORT`).

**Qué aporta:** un despliegue reproducible y seguro, listo para un servidor de producción. Solo falta configurar TLS (certificado y proxy inverso externo o configuración directa en nginx).

## Qué falta y qué necesitamos preparar

### Temas que requieren definición del equipo investigador

- **Referencias y rangos científicos:** facilitar la fuente acordada y los valores de referencia para cada variable, incluidos los percentiles que se quieran utilizar. Los datos actuales son sintéticos y sirven para demostración, no como referencia científica.
- **Pruebas básicas y avanzadas:** confirmar si la clasificación propuesta es adecuada y qué pruebas debería incluir cada nivel.
- **App Metric:** revisar el artículo de Augusto Anguita sobre la aplicación de la Universidad de Granada y acordar qué aspectos conviene comparar o incorporar.

### Trabajo técnico pendiente

- **Autenticación real (OIDC):** elegir el proveedor de identidad —por ejemplo, Unizar u otro— y acordar la configuración necesaria. El acceso disponible ahora es de demostración.
- **TLS para producción:** configurar certificado y HTTPS en el proxy inverso.
- **Validación de accesibilidad y rendimiento:** pasar una revisión con axe-core y medir el rendimiento con el volumen previsto de uso (por ejemplo, 600 escolares).
- **Evolución de la infraestructura:** valorar la migración a PostgreSQL si el volumen de datos lo requiere.

## Preguntas para cerrar en la reunión

1. ¿Qué fuente científica y qué versión de los valores de referencia vamos a utilizar?
2. ¿Confirmamos la propuesta de pruebas básicas y avanzadas? ¿Hay medidas que deban cambiar de nivel?
3. ¿El flujo de traslado implementado (dirección o admin educativa inicia, se conserva historial completo) se ajusta a lo esperado?
4. ¿La estructura de proyectos de investigación (nombre, descripción, fechas, centros, investigadores) cubre lo que necesitáis?
5. ¿Qué proveedor de identidad se utilizará para OIDC y quién puede facilitar su configuración?
6. ¿Qué alcance y prioridad damos a la accesibilidad, el rendimiento y la migración de base de datos?

## Resumen para cerrar

> La aplicación ya permite editar y clasificar las pruebas, importar registros en CSV, consultar la evolución de percentiles, localizar centros, conservar el historial académico de los escolares cuando cambian de curso o de centro, asignar grupos al profesorado para limitar el acceso a los datos, gestionar proyectos de investigación, y desplegarse con Docker Compose. El siguiente paso es validar las decisiones científicas y de uso con el equipo investigador; con esas definiciones podremos cerrar los rangos, la autenticación real y el certificado TLS para producción.

## Verificación recogida en la iteración

- Compilación del servidor (TypeScript): sin errores.
- Tests del motor: 9/9 pasados.
- Tests del cliente: 22/22 pasados.
- Tests del servidor: 11/11 pasados.
