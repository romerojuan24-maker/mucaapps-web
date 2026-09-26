# mucaapps-web

Sitio público de **MUCA Apps** (mucaapps.com). Estático, sin dependencias. Se genera con `node src/build.mjs` y Vercel lo construye solo (ver `vercel.json`).

## Cómo editar

- **Productos, textos, estados y CTAs:** `data/catalogo.json`. No hay fichas escritas a mano en el HTML.
  - `estado`: `por_confirmar` (sin etiqueta) · `piloto` · `en_desarrollo` · `relacionado` · `disponible`.
  - Usa `disponible` **solo** con URL de demo/alta comprobada.
- **Diseño:** `src/styles.css`. Paleta madre **provisional** (brief 26-sep-2026), no identidad aprobada.
- **Plantillas, páginas legales, SEO:** `src/build.mjs`.
- **Menú móvil, filtros y formulario:** `src/app.js`.

Vista local: `node src/build.mjs` y servir `dist/`.

## Rutas

`/` · `/soluciones` · `/soluciones/{checklite, check-suite, muca-crm, muca-legal, muca-property, muca-agro, muca-health, statika-erp}` · `/tecnologia` · `/nosotros` · `/contacto` · `/privacidad` · `/terminos` · `/eliminacion-de-datos` · `sitemap.xml` · `robots.txt`

## Afirmaciones pendientes de verificar antes de lanzamiento

| Tema | Estado en el sitio | Qué falta |
|---|---|---|
| Logo MUCA Apps | Marca SVG sencilla derivada de la propuesta | Logotipo oficial aprobado, favicons |
| Estado de cada app | CheckLite, Check Suite: sin etiqueta. CRM, Legal, Property, Agro: "Piloto controlado". Health: "En desarrollo". ERP: "Proyecto relacionado" | Confirmar contra repos y responsables |
| Módulos de CheckLite / Check Suite | Listados como en el brief | Matriz real de funcionalidades |
| MUCA CRM | "Opera para el portafolio MUCA; externo por demostración controlada" | Validación del flujo externo |
| Precios, pruebas, descargas en tiendas | No se muestran | Evidencia real |
| Capturas de producto | No se usan (las guías de marca no son evidencia funcional) | Capturas reales anonimizadas |
| Teléfono MUCA Apps | WhatsApp +52 614 103 4041 | Confirmar como oficial |
| Aviso de privacidad y términos | Redactados para operar | Revisión legal; aviso específico de MUCA Health (datos de salud) |
| Formulario de contacto | Abre el correo del visitante (mailto) con consentimiento y anti-spam | Integrar con MUCA CRM cuando exista API segura |
| Analítica | No instalada | Definir con consentimiento |
