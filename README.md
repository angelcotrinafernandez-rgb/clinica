# Clínica Dental Pro v2 — citas online con QR + app instalable

Actualizado el 22 de octubre de 2026. Rescatada del repositorio `clinica` de
GitHub (angelcotrinafernandez-rgb), corregida y reorganizada con el mismo
método que la app del asador: el paciente pide cita desde un QR o la app
instalable, sin acceso al panel; la clínica gestiona todo desde el panel y
contesta por WhatsApp.

## Direcciones (cuando se publique)

- Paciente: `.../index.html` (el QR apunta aquí, con `#qr` para ir directo a reservar)
- Panel de la clínica: `.../admin.html` (no se enlaza desde la app del paciente)
- Ahora mismo la versión antigua sigue en:
  https://angelcotrinafernandez-rgb.github.io/clinica/

## Qué hay dentro

- `index.html` — app del paciente (PWA instalable): portada, formulario de
  reserva con huecos libres en directo y aviso por WhatsApp a la clínica.
- `admin.html` — panel (PWA propia): dashboard con estadísticas, citas (tabla y
  calendario), pacientes con ficha, doctores, servicios, bloqueos de agenda,
  contabilidad (facturas con numeración por serie), exportación a Excel,
  copias de seguridad JSON y generador de QR imprimible.
- `js/shared.js`, `js/client.js`, `js/admin.js`, `css/styles.css`
- `js/vendor/` — librerías incluidas en local (QRCode, SheetJS, html2canvas):
  la app no depende de CDNs para esas funciones.
- `manifest.webmanifest` / `manifest-panel.webmanifest`, `sw.js`, iconos.

## Datos y Firebase

La app usa el proyecto Firebase ya existente `clinica-aba55` (el que traía la
versión original; contiene citas, pacientes y configuración reales de pruebas
anteriores). Si falla la conexión, guarda en el propio dispositivo y avisa.
PENDIENTE decidir con Ángel: mantener `clinica-aba55` o mover a otro proyecto
(sinergyslinares tiene el cupo agotado; demopollos@gmail.com se usa para
plantillas). No se ha creado ningún proyecto nuevo.

## Seguridad: pendiente antes de uso comercial

- El panel se protege con una contraseña guardada en la configuración, como
  traía la app original. Es suficiente para la demo, no para producción: las
  reglas de Firestore están abiertas y la contraseña es legible. Lo correcto
  es lo que ya hace el asador: Firebase Authentication + colección `admins`.
- Las citas las puede leer cualquiera con la URL del proyecto (reglas abiertas).
- No hay cobros online.

## Adaptar a otro negocio

Desde el panel (⚙️ Config): nombre, eslogan, WhatsApp, dirección, horarios,
datos fiscales (razón social, NIF, serie y IVA por defecto), contraseña del
panel y plantilla del WhatsApp de confirmación. Servicios, doctores y bloqueos
se editan en sus secciones. Colores en `css/styles.css` (variables `:root`) e
iconos regenerando los PNG.

## Publicar

GitHub Pages: subir todo a la raíz del repositorio `clinica` (rama main) y
Pages lo sirve solo. Firebase Hosting: `firebase deploy` con el proyecto que
se decida. El generador de QR detecta la URL solo (apunta a `index.html`).
