---
name: ponytail-arch
description: Arquitectura limpia y escalable estilo Ponytail para Jernhoder (web + futura app nativa Capacitor). Úsala al estructurar datos, almacenamiento, mapas o GPS.
---
# Arquitectura Ponytail (Jernhoder)
- Separa siempre los datos (`trails`, estado del usuario) de la vista HTML mediante adaptadores limpios (`AppStorage`, `computeConsensus`) listos para conectar a Supabase/backend o Capacitor sin reescribir la UI.
- Prioriza offline-first (localStorage + caché de tiles de Kartverket) y cero bloqueo por login obligatorio.
- El login opcional debe aceptar **Google, Apple y proveedores que funcionen en Noruega** (Vipps/Feide/BankID si se necesitan), además de email; pide solo los scopes mínimos. El idioma debe seguir el **idioma del teléfono** (locale del dispositivo / `navigator.languages`) con **selector manual** para cambiarlo, empezando por noruego Bokmål, Nynorsk, inglés y alemán.
- Mantén `index.html` intacto y trabaja solo en `app.html` con ediciones quirúrgicas.
