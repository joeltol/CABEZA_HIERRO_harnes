---
name: jernhoder-control
description: Reglas estrictas de edición quirúrgica para el proyecto Jernhoder (nml-app). Úsala siempre que edite app.html, CSS o JS.
---

# Reglas de Vibe Coding con Control (Jernhoder / nml-app)
1. NUNCA modifiques, borres ni sobrescribas `index.html` (es la landing original). Trabaja únicamente sobre `app.html`.
2. Antes de hacer cambios grandes en `app.html`, guarda una copia de respaldo en `_backups/` con fecha y hora.
3. Haz solo ediciones quirúrgicas: modifica únicamente las líneas necesarias sin reescribir todo el archivo ni cambiar el diseño o colores originales.
4. Mantén la identidad visual minimalista (estilo Ponytail + Apple Design), mapas de Kartverket y proximidad GPS (30 m aviso / 5 m desbloqueo).
5. Todo el diseño UI/UX debe ser **adaptable a app nativa** (Capacitor): cada interacción tiene que poder ejecutarse de verdad en la app (GPS real, haptics, cámara/QR, compartir, notificaciones), no quedar como demo. Usa adaptadores (`AppStorage`, `shareGuide`, `watchProximity`, `hapticUnlock`) que elijan web o nativo según `Capacitor.isNativePlatform()`. Ver `docs/native-app-plan.md`.
6. Las skills genéricas (arquitectura `ponytail-arch`, `apple-design`, `frontend-design`, calidad web…) viven ahora en la carpeta global `~/.dsh/skills`; esta skill y `jernhoder-brand` son las únicas locales de Jernhoder.
