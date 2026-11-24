# Mejoras y cambios identificados en la reunion

Documento generado a partir de la transcripcion de la reunion de seguimiento del proyecto ARAFIT con los investigadores (Speaker 1 = Luis Mariano, Speaker 3 = Javier, Speaker 4 = Luis, Speaker 5 = otro investigador, Speaker 7 = Jose Antonio).

---

## 1. Importacion masiva de datos desde CSV/Excel

**Prioridad:** Alta

**Contexto:** Luis (Speaker 4) pregunto si era posible subir un CSV con datos de un estudio (50-100 ninos con todas las medidas) directamente a la base de datos en lugar de introducirlos uno a uno. Se confirmo que la funcionalidad de exportar ya existe, pero falta la de **importar**.

**Que hacer:**
- Crear una funcionalidad de **carga masiva de datos** desde fichero CSV.
- Definir una **plantilla estandar** con el orden y formato de las columnas esperado (identificador, grupo, fecha, variables de medicion).
- Validar los datos al importar (rangos, formatos, duplicados).
- Asociar los datos importados al centro y grupo correspondiente.

**Estado actual:** Solo existe exportacion a CSV/JSON. No hay importacion.

---

## 2. Edicion de variables/pruebas en el catalogo

**Prioridad:** Alta

**Contexto:** Un investigador (Speaker 3) pregunto si las variables del catalogo de pruebas se podian editar una vez creadas. La respuesta fue que no se habia implementado la edicion, solo la creacion.

**Que hacer:**
- Anadir funcionalidad de **editar** las variables/pruebas existentes en el catalogo de administracion.
- Permitir modificar nombre, tipo, rangos de alerta y otros campos.

**Estado actual:** Solo se pueden crear y dar de baja, no editar.

---

## 3. Niveles de variables: Estandar y Avanzado

**Prioridad:** Media

**Contexto:** Javier (Speaker 3) sugirio que las variables se clasificasen en dos niveles:
- **Estandar:** Variables basicas obligatorias (peso, talla, etc.).
- **Avanzado/Extendido:** Variables adicionales opcionales (bioimpedancia, composicion corporal, etc.).

Esto permitiria que centros con mas recursos pudieran recoger datos adicionales sin que los que no los midan tengan campos vacios.

**Que hacer:**
- Anadir un campo `nivel` (estandar/avanzado) a las variables en el catalogo de pruebas.
- En la captura de datos, mostrar por defecto las variables estandar y dar opcion de habilitar las avanzadas.
- En los informes, gestionar correctamente los valores no disponibles (N/A) para variables avanzadas no medidas.
- Investigar como lo hace la aplicacion **Metric** (Universidad de Granada, articulo de Augusto Anguita en revista de pediatria) que tiene un esquema similar.

**Estado actual:** Todas las variables estan al mismo nivel, sin distincion.

---

## 4. Seguimiento longitudinal de alumnos (evolucion temporal)

**Prioridad:** Alta

**Contexto:** Luis Mariano (Speaker 1) enfatizo que es fundamental poder ver la **evolucion temporal** de un alumno a lo largo de varios anos. Actualmente las mediciones parecen estar asociadas a un grupo/aula de un curso concreto.

**Que hacer:**
- Asegurar que un alumno que cambia de grupo/aula de un ano a otro siga siendo identificado como el **mismo individuo**.
- Poder **asociar todas las mediciones** de un alumno a lo largo del tiempo, independientemente del grupo/curso.
- Generar **graficos de evolucion temporal** mostrando como cambian sus percentiles a lo largo de los anos.
- Exportar el historico completo de variables de un individuo en multiples momentos temporales.

**Estado actual:** Existe informe individual con graficas, pero la evolucion multi-anual y cambio de grupo necesita verificacion.

---

## 5. Gestion de cambio de centro escolar

**Prioridad:** Media-Baja (implementar tras el punto 4)

**Contexto:** Varios investigadores discutieron el caso de alumnos que cambian de colegio. Es necesario que el sistema reconozca que es el mismo individuo y mantenga su historico.

**Que hacer:**
- Usar el **DNI** como clave unica para identificar al alumno entre centros (propuesta de Luis Mariano).
- Si un alumno no tiene DNI, el centro le asigna un **codigo unico** que se le comunica a la familia en el informe.
- Implementar una opcion de **"alta por traslado"**: al dar de alta un alumno en un nuevo centro, detectar si ya existe en la base de datos y vincular sus datos historicos.
- Comunicar al alumno/familia su codigo identificador en el informe individual, para que lo lleve consigo si cambia de centro.

**Estado actual:** Existe deteccion de duplicados por NIF y nombre+fecha_nacimiento. Falta el flujo de "traslado" entre centros.

---

## 6. Alertas por datos erroneos y fuera de rango

**Prioridad:** Media

**Contexto:** Luis Mariano pregunto si el sistema da alertas cuando se introduce un dato erroneo. La respuesta fue dubitativa, sugiriendo que no esta del todo implementado.

**Que hacer:**
- Verificar y asegurar que al introducir un dato, se muestre una **alerta visual** si el valor esta fuera del rango esperado (definido en el catalogo de pruebas).
- No descartar el dato (puede ser correcto), pero si avisar al usuario.
- Anadir alertas de **cambio de franja de percentil**: cuando un alumno pasa de una franja normal a una de riesgo entre mediciones.

**Estado actual:** Existe logica de rangos de alerta en el backend (out-of-range warnings), pero hay que verificar que se muestra correctamente en el frontend.

---

## 7. Filtrado por codigo de centro

**Prioridad:** Baja

**Contexto:** Se menciono la posibilidad de filtrar centros por su codigo en la zona de administracion.

**Que hacer:**
- Anadir un **filtro/buscador por codigo** en la lista de centros del panel de administracion.

**Estado actual:** Los centros tienen codigo pero el filtrado por codigo no esta confirmado.

---

## 8. Soporte para proyectos/grupos de investigacion

**Prioridad:** Media

**Contexto:** Javier sugirio que ademas de colegios, se pudieran dar de alta **proyectos de investigacion** como entidades independientes. Un grupo de investigacion externo al ambito escolar deberia poder usar la plataforma con su propia base de datos pseudoanonimizada.

**Que hacer:**
- Anadir el concepto de **"proyecto de investigacion"** como entidad en el sistema (similar a un centro, pero para investigadores externos).
- Asegurar que los datos de investigacion no se dupliquen con los de centros escolares.
- El rol de investigacion ya existe, pero habria que asociarlo a proyectos concretos.

**Estado actual:** Existe el rol de investigacion con acceso a datos pseudoanonimizados, pero no la entidad "proyecto de investigacion" como tal.

---

## 9. Autenticacion real (OIDC)

**Prioridad:** Alta (ya conocido)

**Contexto:** Teresa menciono que aun no esta implementada la autenticacion real por roles (OIDC). Los investigadores confirmaron que el administrador seria quien da los permisos de acceso.

**Que hacer:**
- Implementar **OIDC** para la autenticacion real.
- El administrador gestiona quien puede acceder y con que rol.
- Cada rol solo ve su zona correspondiente al entrar.

**Estado actual:** Login de demostracion con selector de rol. OIDC marcado como pendiente en README.

---

## 10. Percentiles y rangos de riesgo con valores reales

**Prioridad:** Alta

**Contexto:** Se discutieron los percentiles de riesgo a usar. Los investigadores indicaron:
- **Obesidad:** Percentil 95
- **Baja talla:** Percentil 3
- **Talla alta:** Percentil 97
- **Zona de vigilancia:** Percentiles 10 y 90
- **Casos patologicos:** Percentil 3

Los datos actuales son de internet y no validados por los investigadores.

**Que hacer:**
- Esperar a que los investigadores proporcionen la **lista definitiva de variables** y sus **rangos de alerta** reales.
- Configurar los percentiles de corte segun lo que indiquen (3, 10, 90, 95, 97).
- Anadir la **lista de variables de la proxima reunion** al catalogo.

**Estado actual:** Los semaforos/alertas usan valores buscados en internet, no los definidos por el equipo investigador.

---

## 11. Revisar aplicaciones existentes similares

**Prioridad:** Media (investigacion)

**Contexto:** Luis (Speaker 5) recomendo revisar aplicaciones similares para sacar ideas:
- **Metric** - Universidad de Granada (articulo de Augusto Anguita, publicado en revista de Pediatria).
- Otra aplicacion de **pediatras gastroenterologos** (pendiente de que Luis envie referencia).
- La aplicacion que menciono Jose Antonio.

**Que hacer:**
- Buscar el articulo de Metric y analizar su interfaz, funcionalidades y niveles de variables.
- Identificar funcionalidades que se puedan incorporar a ARAFIT.

---

## 12. Comite de Etica (CECA)

**Prioridad:** Informativo (no es tarea de desarrollo)

**Contexto:** Jose Antonio indico que para usar datos reales de menores hay que pasar por el Comite de Etica (CECA). Se comprometieron a iniciar el proceso.

**Relevancia para el desarrollo:**
- Si se aprueba el CECA, se podran cargar datos reales historicos para validar la plataforma.
- Mientras tanto, se trabaja con **datos simulados** para el TFG.
- Asegurar que el sistema cumple con los requisitos de proteccion de datos (ya implementado: cifrado AES-256-GCM, pseudoanonimizacion, dual database).

---

## Resumen por prioridad

| Prioridad | Mejora |
|-----------|--------|
| **Alta** | Importacion CSV, Edicion de variables, Seguimiento longitudinal, OIDC, Percentiles reales |
| **Media** | Niveles estandar/avanzado, Alertas de datos, Proyectos de investigacion, Revisar apps similares |
| **Media-Baja** | Cambio de centro escolar |
| **Baja** | Filtrado por codigo de centro |
| **Info** | CECA (no es desarrollo) |

---

## Proximos pasos acordados

1. Los investigadores proporcionan la **lista de variables y rangos**.
2. Teresa revisa las aplicaciones **Metric** y similares.
3. Proxima reunion: **miercoles 25** (dos semanas despues de esta reunion).
4. Jose Antonio inicia el proceso del **CECA**.
5. Se valora hacer un **pilotaje** con datos reales re-midiendo ninos del ultimo estudio.
