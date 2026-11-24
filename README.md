# ARAFIT · prototipo

Plataforma web (PWA) para recoger, validar, calcular y devolver datos de condición física del alumnado aragonés de 6 a 16 años. Parte del plan de trabajo (PEC1) y del análisis y diseño (PEC2), en `docs/`.

> **Todos los datos son sintéticos.** La tabla de referencia incluida es de demostración, no científica; se sustituirá por la publicada (Ortega et al., 2023).

## Arranque rápido (Node 22+, sin Docker)

```bash
npm install
npm run seed      # opcional: recarga los datos sintéticos (la API los carga sola si la BD está vacía)
npm run dev       # API en :3000 y web en :5173
```

Para probar la instalación como PWA y el modo sin conexión usa la versión compilada:

```bash
npm run build
npm run start -w server &                          # API
npm run preview -w client                          # web en :5173 (proxy /api → :3000)
```

Pruebas: `npm test` (motor, API y cliente). Calidad: `npm run lint` / `npm run lint:fix` (Biome). Requiere Node 24 (`.nvmrc`).

## Estructura

| Carpeta | Contenido |
|---|---|
| `motor/` | Motor científico en JS puro (IMC, Z por LMS, percentil, interpolación por edad exacta). Sin acceso a BD. |
| `server/` | API REST NestJS 10 + TypeScript (módulos, DTOs con class-validator, Swagger en `/swagger`, health en `/api/salud`) sobre SQLite (`node:sqlite`) en dos ficheros: `datos.db` (pseudonimizado) e `identidad.db` (datos personales cifrados con AES-256-GCM). Configuración en `server/.env.example`. |
| `client/` | React + Vite PWA. Dexie/IndexedDB con cola de sincronización y datos locales cifrados con Web Crypto. |

## Perfiles de demostración (RBAC)

| Perfil | Qué puede hacer |
|---|---|
| Profesorado (`marta@`, `jorge@`) | Captura por grupo (offline), conflictos, informes, aula |
| Dirección (`direccion1@`) | Altas/bajas de escolares y docentes, duplicados, códigos de familia, informes |
| Familia (`familia@`) | Informe individual de su escolar + PDF |
| Investigación (`investigacion@`) | Exportación CSV/JSON pseudonimizada |
| Administración técnica (`admin@`) | Centros, catálogo de pruebas, referencias versionadas, auditoría |
| Administración educativa | Panel territorial (fuera del prototipo) |

## Estado frente a PEC2

| Requisito | Estado |
|---|---|
| RF-01 centros y personal | Altas/bajas; traspaso de registros al dar de baja un docente (RF-01.3) implementado |
| RF-02 pseudonimización | Esquema aislado, cifrado, IdI, duplicados por NIF/nombre+fecha |
| RF-03 catálogo | 7 pruebas + IMC derivado, rangos y alertas; alta de pruebas |
| RF-04 captura | Por grupo, avisos sin borrar, offline, idempotente (`IdCliente`), conflictos, solo editas lo tuyo |
| RF-05 motor | LMS con referencia versionada; recalcular al activar otra versión sin tocar el dato bruto |
| RF-06 informes | Individual web + PDF; de aula con k-anonimato (k=10) |
| RF-07 exportación | API REST, CSV y JSON |
| RNF-02 | Cifrado de identidad, auditoría de solo inserción (triggers). **Pendiente:** OIDC real (hay login demo) y TLS en despliegue |
| RNF-03 | Etiquetas, foco visible, contraste, roles ARIA; **pendiente:** pasar axe-core |

## Pendiente / siguientes pasos

- OIDC (código + PKCE) contra Keycloak y migración a PostgreSQL con Docker Compose (esquemas `datos`/`identidad` con roles distintos).
- Referencia científica real (Ortega et al., 2023) y casos de resultado conocido aportados por el equipo.
- Playwright + axe-core, medición de rendimiento (<1,5 s / <3 s) con 600 escolares.
- Asignación de grupos a docentes (ahora ven todos los del centro).
