# ARAFIT · Guía para explicar el proyecto

Reunión: **Plataforma actividad física**, lunes 9 nov 2026, 17:00–18:00 (CET), Google Meet `meet.google.com/vgd-qhtf-iuk`.
Organiza Luis Mariano Esteban Escaño (Unizar). Invitados: javeste, joseant y lmoreno (@unizar.es).

---

## 1. Idea en 30 segundos

ARAFIT es una **plataforma web (PWA)** para **recoger, validar, calcular y devolver** datos de condición física del alumnado aragonés de **6 a 16 años**.

- El **profesorado de Educación Física** mide a los escolares en el aula (también **sin conexión**).
- El sistema calcula **percentiles y franjas** con una tabla de referencia versionada.
- Las **familias** reciben un informe individual (web y PDF); el centro obtiene informes de aula; **investigación** puede exportar datos **pseudonimizados**.

> Aviso para la reunión: **todos los datos son sintéticos** y la tabla de referencia incluida es de **demostración**. Se sustituirá por la publicada (Ortega et al., 2023).

## 2. Quién usa qué (perfiles)

| Perfil | Demo | Qué hace |
|---|---|---|
| Profesorado EF | `marta@`, `jorge@` | Captura por grupo (offline), conflictos, informes, informe de aula |
| Dirección | `direccion1@` | Altas/bajas de escolares y docentes, duplicados, códigos de familia, informes |
| Familia | `familia@` | Informe individual de su escolar + PDF |
| Investigación | `investigacion@` | Exportación CSV/JSON pseudonimizada |
| Administración técnica | `admin@` | Centros, catálogo de pruebas, referencias versionadas, auditoría |
| Administración educativa | – | Panel territorial (fuera del prototipo) |

Todos los correos terminan en `@arafit.test`. El acceso demo es un selector de perfil; el real será por OIDC.

## 3. Guion de demo (5–7 min)

1. **Profesorado (Marta)** → *Captura*: elige grupo, fecha y prueba; introduce valores. Un valor fuera de rango **avisa pero no borra**. Mostrar el estado "pendiente / sincronizado".
2. **Sin conexión**: en DevTools → Network → *Offline*; seguir capturando; al volver la red, **Sincronizar**. Repetir el envío no duplica (idempotente).
3. **Informes**: percentil con barra, franja, evolución y **PDF**.
4. **Informe de aula**: grupos con **menos de 10 escolares se ocultan** (k-anonimato).
5. **Dirección**: alta de escolar con NIF repetido → aviso de **duplicado**; baja de docente con registros → obliga a **traspasar**.
6. **Familia**: solo ve a su escolar; probar a pedir otro devuelve 403.
7. **Investigación**: exportación sin NIF ni nombre.
8. **Admin**: activar otra versión de referencia → **recalcula sin tocar el dato bruto**; auditoría de solo inserción.

Arranque: `npm install && npm run dev` (API `:3000`, web `:5173`/`:5174` si el puerto está ocupado). Swagger: `http://localhost:3000/swagger`.

## 4. Arquitectura

Monorepo con npm workspaces en tres paquetes:

| Paquete | Tecnología | Responsabilidad |
|---|---|---|
| `motor/` | JavaScript puro (ESM) | Cálculo científico: IMC, Z por **LMS**, percentil, interpolación por **edad exacta**, franjas. **Sin acceso a BD**, fácil de validar con casos conocidos. |
| `server/` | **NestJS 10 + TypeScript**, SQLite (`node:sqlite`) | API REST bajo `/api`, validación con DTOs, RBAC, Swagger, health checks, logs con pino. |
| `client/` | **React + Vite**, PWA, SCSS, react-query, Dexie | Interfaz, modo offline, cola de sincronización. |

### Servidor (NestJS)

Un módulo por funcionalidad: `auth`, `identity`, `students`, `teachers`, `centers`, `activities`, `records`, `calculation`, `references`, `reports`, `export`, `audit`, `health`, `seed`, `database`.

- **Guards globales:** `AuthGuard` (token HMAC, por cabecera `Bearer` o `?token=` para abrir el PDF) y `RolesGuard` (decorador `@Roles`).
- **Validación:** `ValidationPipe` global con DTOs; errores siempre como `{ error, ... }`.
- **Endpoints útiles:** `/api/salud`, `/api/health/liveness`, `/api/health/readiness`.
- Swagger solo fuera de producción.

### Cliente (React)

Estructura por componente (`componente/componente.jsx` + `.scss`), con `constants/`, `hooks/`, `services/`, `contexts/` y `utils/`. Diseño responsive: **barra lateral** en escritorio y **pestañas inferiores** en móvil; las tablas pasan a tarjetas en pantallas pequeñas.

## 5. Decisiones clave y por qué (preguntas probables)

**¿Cómo protegéis la identidad?**
Dos bases de datos separadas: `datos.db` (solo **IdI**, seudónimo) e `identidad.db` (nombre y NIF **cifrados con AES-256-GCM**). Quien analiza datos nunca ve identidad. La auditoría es de **solo inserción** (triggers impiden borrar o modificar).

**¿Cómo funciona offline?**
Dexie/IndexedDB guarda los registros en una cola con un **`IdCliente`** único. Al sincronizar, el servidor es **idempotente**: reenviar no duplica. Los datos locales se cifran con Web Crypto.

**¿Qué pasa si dos docentes miden lo mismo?**
Se detecta un **conflicto**: se conservan **ambos intentos** y se resuelve después. Cada docente solo corrige **lo suyo** (RF-04.4).

**¿Y si un valor es raro?**
Se **avisa** (fuera de rango) pero **no se descarta** el dato.

**¿Cómo se calcula el percentil?**
Método **LMS**: Z = ((valor/M)^L − 1) / (L·S); el percentil sale de la normal acumulada. Los parámetros se **interpolan por edad exacta** (fecha de nacimiento vs. fecha de medición) y por sexo. La referencia es **versionada**: al activar otra se **recalcula** sin modificar el dato bruto.

**¿Por qué k-anonimato?**
Un informe de aula con pocos escolares podría identificar a alguien. Con **k = 10** se oculta cualquier grupo menor.

**¿Por qué SQLite y no PostgreSQL?**
Es un **prototipo** sin Docker. El esquema ya está separado (`datos`/`identidad`) para migrar a PostgreSQL con roles distintos.

**¿Por qué reescribir con NestJS y SCSS?**
Estructura mantenible: módulos, DTOs, tests, Swagger y componentes por carpeta, alineado con los proyectos de referencia de la organización.

## 6. Estado frente a los requisitos

| Requisito | Estado |
|---|---|
| RF-01 centros y personal | Altas/bajas; traspaso de registros al dar de baja un docente |
| RF-02 pseudonimización | Esquema aislado, cifrado, IdI, duplicados por NIF y nombre+fecha |
| RF-03 catálogo | 7 pruebas + IMC derivado, rangos y alertas; alta de pruebas |
| RF-04 captura | Por grupo, avisos, offline, idempotente, conflictos, solo editas lo tuyo |
| RF-05 motor | LMS versionado; recalcular al activar otra versión |
| RF-06 informes | Individual web + PDF; de aula con k-anonimato (k=10) |
| RF-07 exportación | API REST, CSV y JSON |
| RNF-02 seguridad | Cifrado y auditoría hechos. **Pendiente:** OIDC real y TLS en despliegue |
| RNF-03 accesibilidad | Etiquetas, foco visible, contraste, roles ARIA. **Pendiente:** axe-core |

## 7. Qué NO está hecho (decirlo con claridad)

- Login real **OIDC (código + PKCE) con Keycloak**; ahora hay selector demo.
- Migración a **PostgreSQL + Docker Compose**.
- **Referencia científica real** (Ortega et al., 2023) y casos de resultado conocido aportados por el equipo para validar el motor.
- **Playwright + axe-core** y medición de rendimiento (objetivo < 1,5 s / < 3 s con 600 escolares).
- **Asignación de grupos a docentes** (ahora ven todos los del centro).
- Panel de administración educativa (territorial).

## 8. Qué pedir al equipo en la reunión
ceica 
1. La **tabla de referencia real** y casos de prueba con resultado conocido.
2. Confirmar el **umbral k** y los **rangos de alerta** por prueba.
3. Decisión sobre **OIDC/Keycloak** y entorno de despliegue (¿infraestructura de Unizar?).
4. Criterio para **asignar grupos a docentes** y para resolver **conflictos** de medición.
5. Calendario de una **prueba piloto** con centros reales.

## 9. Calidad y comandos

| Acción | Comando |
|---|---|
| Instalar | `npm install` |
| Desarrollo | `npm run dev` |
| Recargar datos demo | `npm run seed` |
| Tests (motor, API, cliente) | `npm test` |
| Lint y formato (Biome) | `npm run lint` / `npm run lint:fix` |
| Compilar | `npm run build` |

Requiere **Node 24** (`.nvmrc`). Tests: 9 del motor, 11 de la API, 22 del cliente.

## 10. Frases de apoyo

- «Es un prototipo funcional de extremo a extremo con datos sintéticos; la parte científica espera la referencia real.»
- «El motor está aislado y es puro: se valida con casos conocidos sin tocar la aplicación.»
- «La identidad y los datos de salud viven en bases separadas; la exportación nunca incluye nombre ni NIF.»
- «Funciona en el aula sin red y sincroniza después sin duplicar.»
