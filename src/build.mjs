// Genera el sitio estático en /dist a partir de data/catalogo.json. Sin dependencias.
// Uso: node src/build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
const SITE = 'https://mucaapps.com';
const HOY = '26 de septiembre de 2026';
const cat = JSON.parse(readFileSync(join(root, 'data/catalogo.json'), 'utf8'));
const productos = [...cat.productos].sort((a, b) => a.orden - b.orden);
const famNombre = Object.fromEntries(cat.familias.map(f => [f.id, f.nombre]));

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ESTADO = {
  piloto: 'Piloto controlado',
  en_desarrollo: 'En desarrollo',
  relacionado: 'Proyecto relacionado',
  disponible: 'Disponible',
  por_confirmar: ''
};
const badge = p => ESTADO[p.estado] ? `<span class="badge">${ESTADO[p.estado]}</span>` : '';

const mark = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6 L33 20 L20 34 L7 20 Z" fill="none" stroke="#27c5b8" stroke-width="2.4"/><line x1="7" y1="20" x2="33" y2="20" stroke="#27c5b8" stroke-width="2"/><circle cx="20" cy="6" r="4.6" fill="#e9c77b"/><circle cx="7" cy="20" r="4.6" fill="#27c5b8"/><circle cx="33" cy="20" r="4.6" fill="#27c5b8"/><circle cx="20" cy="34" r="4.6" fill="#27c5b8"/></svg>`;

const NAV = [
  ['/soluciones', 'Soluciones'],
  ['/tecnologia', 'Tecnología'],
  ['/nosotros', 'Nosotros'],
  ['/contacto', 'Contacto']
];

function layout({ path, title, desc, body, jsonld }) {
  const nav = NAV.map(([h, t]) => `<li><a href="${h}"${path.startsWith(h) ? ' aria-current="page"' : ''}>${t}</a></li>`).join('');
  const prodLinks = productos.map(p => `<li><a href="/soluciones/${p.id}">${esc(p.nombre)}</a></li>`).join('');
  const fullTitle = path === '/' ? title : `${title} · MUCA Apps`;
  return `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path === '/' ? '/' : path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MUCA Apps">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:locale" content="es_MX">
<meta name="theme-color" content="#0d1b33">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="/styles.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
</head>
<body>
<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="site">
  <div class="wrap">
    <a class="brand" href="/" aria-label="MUCA Apps, inicio">${mark}<b>MUCA</b><span>Apps</span></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="menu">Menú</button>
    <nav class="main" id="menu" aria-label="Principal"><ul>${nav}</ul></nav>
  </div>
</header>
<main id="contenido">
${body}
</main>
<footer class="site">
  <div class="wrap">
    <div class="cols4">
      <div>
        <a class="brand" href="/" aria-label="MUCA Apps, inicio">${mark}<b>MUCA</b><span>Apps</span></a>
        <p>Aplicaciones para administrar, vender, operar y cuidar lo que importa.</p>
        <p><a href="mailto:contacto@mucaapps.com">contacto@mucaapps.com</a></p>
      </div>
      <div><h4>Soluciones</h4><ul>${prodLinks}</ul></div>
      <div><h4>MUCA Apps</h4><ul><li><a href="/soluciones">Catálogo</a></li><li><a href="/tecnologia">Tecnología</a></li><li><a href="/nosotros">Nosotros</a></li><li><a href="/contacto">Contacto</a></li></ul></div>
      <div><h4>Legal</h4><ul><li><a href="/privacidad">Aviso de privacidad</a></li><li><a href="/terminos">Términos del servicio</a></li><li><a href="/eliminacion-de-datos">Eliminación de datos</a></li></ul></div>
    </div>
    <p class="legal">© 2026 MUCA Apps · Marca de Juan Martín Romero Fernández, persona física con actividad empresarial · Chihuahua, México. Los equipos STATIX son de Statika Electronics y se atienden por su propio canal.</p>
  </div>
</footer>
<script src="/app.js" defer></script>
</body>
</html>`;
}

const card = p => `<a class="pcard" href="/soluciones/${p.id}" data-familia="${p.familia}" style="--acc:${p.acento}">
  <span class="fam">${esc(famNombre[p.familia])}</span>
  <h3>${esc(p.nombre)}${badge(p)}</h3>
  <p class="tit">${esc(p.titular)}</p>
  <p>${esc(p.resumen)}</p>
  <span class="more">Conocer ${esc(p.nombre)} →</span>
</a>`;

const filters = () => `<div class="filters" role="group" aria-label="Filtrar por área">
  <button type="button" data-fam="todas" aria-pressed="true">Todas</button>
  ${cat.familias.map(f => `<button type="button" data-fam="${f.id}" aria-pressed="false">${esc(f.nombre)}</button>`).join('')}
</div>`;

const ico = {
  brain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M8 7a3 3 0 1 0-3 3M16 7a3 3 0 1 1 3 3M5 10a3 3 0 0 0 0 6M19 10a3 3 0 0 1 0 6M5 16a3 3 0 0 0 7 2M19 16a3 3 0 0 1-7 2"/></svg>',
  kit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 12l9 4 9-4M3 17l9 4 9-4"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
  export: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v12M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  trace: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h7"/></svg>'
};

const ctaBand = (t = '¿Qué necesita tu negocio?', s = 'Cuéntanos qué quieres resolver y te decimos qué solución encaja y en qué etapa está.') => `<section><div class="wrap"><div class="cta-band"><div><h2>${t}</h2><p>${s}</p></div><a class="btn" href="/contacto">Hablar con MUCA Apps</a></div></div></section>`;

const net = `<svg class="hero-net" viewBox="0 0 460 360" aria-hidden="true"><g stroke="#27c5b8" stroke-opacity=".6" stroke-width="2" fill="none"><path d="M180 60 L300 110 L240 250 L90 220 L60 90 Z M180 60 L240 250 M300 110 L420 40 M300 110 L380 230 L240 250"/></g><g fill="#27c5b8"><circle cx="60" cy="90" r="9"/><circle cx="300" cy="110" r="11"/><circle cx="240" cy="250" r="10"/><circle cx="90" cy="220" r="12"/><circle cx="420" cy="40" r="7"/><circle cx="380" cy="230" r="9"/></g><circle cx="180" cy="60" r="16" fill="#e9c77b"/></svg>`;

const pages = {};

// Home
pages['/'] = layout({
  path: '/',
  title: 'MUCA Apps — Aplicaciones para administrar, vender y operar tu negocio',
  desc: 'MUCA Apps desarrolla aplicaciones especializadas para negocios en México: gestión y finanzas, ventas, legal, inmuebles, agro y salud, con inteligencia integrada y control de tus datos.',
  jsonld: { '@context': 'https://schema.org', '@type': 'Organization', name: 'MUCA Apps', url: SITE, email: 'contacto@mucaapps.com', address: { '@type': 'PostalAddress', addressLocality: 'Chihuahua', addressRegion: 'Chihuahua', addressCountry: 'MX' } },
  body: `
<div class="hero"><div class="wrap">
  ${net}
  <span class="eyebrow">Ecosistema de software</span>
  <h1>Tecnología para convertir información en <em>mejores decisiones</em>.</h1>
  <p>Aplicaciones especializadas para administrar, vender, operar y cuidar lo que importa, con inteligencia integrada y control de tus datos.</p>
  <div class="btn-row"><a class="btn" href="/soluciones">Explorar soluciones</a><a class="btn ghost" href="/contacto">Hablar con MUCA Apps</a></div>
</div></div>

<section><div class="wrap">
  <h2>Problemas que resolvemos</h2>
  <p class="sub">Cada aplicación parte de un problema concreto de un sector.</p>
  <div class="grid two">
    <div class="feat"><h3>Finanzas y operación</h3><p>Saber qué dinero sale, qué dinero debe entrar y cómo va la operación, sin perseguir comprobantes. <a href="/soluciones/checklite">CheckLite</a> · <a href="/soluciones/check-suite">Check Suite</a></p></div>
    <div class="feat"><h3>Ventas</h3><p>Que cada prospecto que llega por mensaje o formulario tenga respuesta y seguimiento. <a href="/soluciones/muca-crm">MUCA CRM</a></p></div>
    <div class="feat"><h3>Legal</h3><p>Expedientes, documentos y plazos en orden para cada asunto. <a href="/soluciones/muca-legal">MUCA Legal</a></p></div>
    <div class="feat"><h3>Inmuebles</h3><p>Contratos, rentas, gastos y rendimiento por inmueble. <a href="/soluciones/muca-property">MUCA Property</a></p></div>
    <div class="feat"><h3>Agro</h3><p>Costos, insumos y evidencia de campo por lote y ciclo. <a href="/soluciones/muca-agro">MUCA Agro</a></p></div>
    <div class="feat"><h3>Salud</h3><p>El historial de cada persona, organizado para su atención. <a href="/soluciones/muca-health">MUCA Health</a></p></div>
  </div>
</div></section>

<section class="soft" id="catalogo"><div class="wrap">
  <h2>Nuestras aplicaciones</h2>
  <p class="sub">Cada producto conserva su propia identidad. La disponibilidad se confirma por aplicación.</p>
  ${filters()}
  <div class="grid">${productos.map(card).join('')}</div>
</div></section>

<section><div class="wrap">
  <h2>Inteligencia integrada, no otra app más</h2>
  <p class="sub">Dos capas de tecnología compartida trabajan dentro de cada producto.</p>
  <div class="grid two">
    <div class="feat"><div class="icon">${ico.brain}</div><h3>MUCA Brain</h3><p>Asistencia por voz y texto que ayuda a encontrar, explicar y revisar información dentro de cada aplicación, con fuentes y bajo supervisión.</p></div>
    <div class="feat"><div class="icon">${ico.kit}</div><h3>MUCA Kit</h3><p>Componentes comunes —lectura de documentos, identidad, auditoría y reportes— para que todas las apps trabajen con el mismo cuidado.</p></div>
  </div>
  <p style="margin-top:18px"><a href="/tecnologia">Conocer la tecnología →</a></p>
</div></section>

<section class="soft"><div class="wrap">
  <h2>Tus datos son tuyos</h2>
  <p class="sub">Principios con los que construimos cada aplicación.</p>
  <div class="grid">
    <div class="feat"><div class="icon">${ico.lock}</div><h3>Separados por cliente</h3><p>Cada negocio ve solo su propia información.</p></div>
    <div class="feat"><div class="icon">${ico.user}</div><h3>Conexión autorizada</h3><p>Las integraciones con otras plataformas se activan solo con tu autorización.</p></div>
    <div class="feat"><div class="icon">${ico.export}</div><h3>Exportación y borrado</h3><p>Puedes pedir tus datos o su eliminación.</p></div>
    <div class="feat"><div class="icon">${ico.trace}</div><h3>Trazabilidad</h3><p>Registro de quién hizo qué y cuándo.</p></div>
  </div>
</div></section>
${ctaBand()}`
});

// Soluciones
pages['/soluciones'] = layout({
  path: '/soluciones',
  title: 'Soluciones',
  desc: 'Catálogo de aplicaciones MUCA Apps: CheckLite, Check Suite, MUCA CRM, MUCA Legal, MUCA Property, MUCA Agro, MUCA Health y STATIKA ERP.',
  body: `
<div class="page-hero"><div class="wrap"><div class="crumbs"><a href="/">Inicio</a> / Soluciones</div><h1>Soluciones</h1><p>Aplicaciones por área. Elige la que se parece a tu problema.</p></div></div>
<section><div class="wrap">
  ${filters()}
  <div class="grid">${productos.map(card).join('')}</div>
</div></section>
<section class="soft"><div class="wrap">
  <h2>Herramientas de la línea Statika</h2>
  <p class="sub">Para quienes usan equipos de aplicación agrícola de Statika Electronics. Se atienden por el canal de Statika, no por MUCA Apps.</p>
  <div class="grid two">
    ${cat.complementarias.map(c => `<div class="feat"><h3>${esc(c.nombre)}</h3><p>${esc(c.resumen)}</p><p style="margin-top:10px"><a href="${c.url}" rel="noopener">Ir a Statika Electronics →</a></p></div>`).join('')}
  </div>
</div></section>
${ctaBand('¿No sabes cuál elegir?', 'Escríbenos qué quieres resolver y te orientamos.')}`
});

// Fichas de producto
for (const p of productos) {
  const bg = p.acentoFondo || '#0d1b33';
  const extra = [];
  if (p.modulos) extra.push(`<h2>Módulos</h2><div class="grid">${p.modulos.map(m => `<div class="feat"><h3>${esc(m.nombre)}</h3><p>${esc(m.texto)}</p></div>`).join('')}</div>`);
  if (p.bloques) extra.push(`<h2>Módulos por área</h2><p class="sub">Se habilitan por etapas.</p>${p.bloques.map(b => `<details class="acc"><summary>${esc(b.nombre)}</summary><p>${esc(b.texto)}</p></details>`).join('')}`);
  if (p.comoFunciona) extra.push(`<h2>Cómo funciona</h2><ol class="steps">${p.comoFunciona.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`);
  if (p.relacion) extra.push(`<h2>Relación con la línea Statika</h2><p>${esc(p.relacion)} <a href="https://statikaelectronics.com.mx" rel="noopener">Statika Electronics →</a></p>`);
  pages[`/soluciones/${p.id}`] = layout({
    path: `/soluciones/${p.id}`,
    title: `${p.nombre} — ${p.titular}`,
    desc: `${p.nombre}: ${p.resumen} ${p.para}`,
    body: `
<div class="prod-hero" style="--acc:${p.acento};--accbg:${bg}"><div class="wrap">
  <div class="crumbs"><a href="/">Inicio</a> / <a href="/soluciones">Soluciones</a> / ${esc(p.nombre)}</div>
  ${ESTADO[p.estado] ? `<span class="badge">${ESTADO[p.estado]}</span>` : ''}
  <h1>${esc(p.nombre)}</h1>
  <p class="tit">${esc(p.titular)}</p>
  <p>${esc(p.resumen)} ${esc(p.para)}</p>
  <a class="btn" href="/contacto?producto=${p.id}">${esc(p.cta)}</a>
</div></div>
<section style="--acc:${p.acento}"><div class="wrap cols">
  <div>
    <h2>El problema</h2>
    <p class="problem">${esc(p.problema)}</p>
    <h2 style="margin-top:36px">Lo que resuelve</h2>
    <ul class="checks">${p.beneficios.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
  </div>
  <aside>
    <div class="feat"><h3>Para quién</h3><p>${esc(p.para)}</p></div>
    <p class="note" style="margin-top:16px"><b>Alcance:</b> ${esc(p.limites)}</p>
  </aside>
</div></section>
${extra.length ? `<section class="soft" style="--acc:${p.acento}"><div class="wrap">${extra.join('<div style="height:40px"></div>')}</div></section>` : ''}
${ctaBand(`¿Te interesa ${esc(p.nombre)}?`, 'Déjanos tus datos y te contactamos para revisar tu caso.')}`
  });
}

// Tecnología
pages['/tecnologia'] = layout({
  path: '/tecnologia',
  title: 'Tecnología',
  desc: 'MUCA Brain y MUCA Kit: la tecnología compartida dentro de las aplicaciones MUCA Apps, con privacidad, seguridad y control de datos.',
  body: `
<div class="page-hero"><div class="wrap"><div class="crumbs"><a href="/">Inicio</a> / Tecnología</div><h1>Tecnología</h1><p>Lo que comparten todas las aplicaciones. No se venden por separado: vienen dentro de cada producto.</p></div></div>
<section><div class="wrap grid two">
  <div class="feat"><div class="icon">${ico.brain}</div><h3>MUCA Brain</h3><p>Asistencia por voz y texto para encontrar y explicar información, investigar con fuentes y apoyar operaciones supervisadas dentro de cada aplicación. Separa lo que está documentado de lo que es sugerencia.</p></div>
  <div class="feat"><div class="icon">${ico.kit}</div><h3>MUCA Kit</h3><p>Componentes comunes: lectura de documentos (OCR), identidad y permisos, auditoría y reportes. Lo que se construye una vez se aplica igual en todas las apps.</p></div>
</div></section>
<section class="soft"><div class="wrap">
  <h2>Privacidad y seguridad</h2>
  <p class="sub">Compromisos que guían el desarrollo de cada aplicación.</p>
  <ul class="checks">
    <li>Los datos de cada cliente están separados y son suyos.</li>
    <li>Permisos por rol: cada persona ve lo que le corresponde.</li>
    <li>Integraciones con otras plataformas solo con autorización del cliente.</li>
    <li>Exportación de datos y solicitudes de borrado.</li>
    <li>Registro de actividad para saber quién hizo qué y cuándo.</li>
  </ul>
</div></section>
${ctaBand()}`
});

// Nosotros
pages['/nosotros'] = layout({
  path: '/nosotros',
  title: 'Nosotros',
  desc: 'MUCA Apps es la línea de software de Juan Martín Romero Fernández en Chihuahua, México. Relación con Statika Electronics.',
  body: `
<div class="page-hero"><div class="wrap"><div class="crumbs"><a href="/">Inicio</a> / Nosotros</div><h1>Nosotros</h1><p>Software hecho desde la operación real de un negocio.</p></div></div>
<section><div class="wrap cols">
  <div>
    <h2>Propósito</h2>
    <p>MUCA Apps construye aplicaciones para que los negocios conviertan su información en mejores decisiones: administrar el dinero, vender con seguimiento, operar con orden y cuidar lo que importa.</p>
    <h2 style="margin-top:32px">Relación con Statika Electronics</h2>
    <p>MUCA Apps nació junto a Statika Electronics, fabricante de equipo electrónico para la agricultura. Son dos líneas distintas: MUCA Apps es software y Statika es equipo físico (STATIX, Incrustronic). Cada una tiene su propio catálogo, su propio canal de venta y su propio WhatsApp.</p>
  </div>
  <aside class="feat">
    <h3>Quién presta el servicio</h3>
    <div class="facts" style="grid-template-columns:1fr;margin-top:10px">
      <div><b>Titular</b>Juan Martín Romero Fernández, persona física con actividad empresarial, que opera bajo la marca MUCA Apps</div>
      <div><b>Ubicación</b>Chihuahua, Chihuahua, México</div>
      <div><b>Actividad</b>Desarrollo y venta por suscripción de software para negocios</div>
      <div><b>Contacto</b><a href="mailto:contacto@mucaapps.com">contacto@mucaapps.com</a></div>
    </div>
  </aside>
</div></section>
${ctaBand()}`
});

// Contacto
const opts = productos.map(p => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('');
pages['/contacto'] = layout({
  path: '/contacto',
  title: 'Contacto',
  desc: 'Contacta a MUCA Apps para solicitar información, demostraciones o pilotos de nuestras aplicaciones.',
  body: `
<div class="page-hero"><div class="wrap"><div class="crumbs"><a href="/">Inicio</a> / Contacto</div><h1>Hablemos</h1><p>Cuéntanos qué quieres resolver. Este canal es solo para el software de MUCA Apps.</p></div></div>
<section><div class="wrap cols">
  <form class="contact" novalidate>
    <div class="row2">
      <div><label for="nombre">Nombre</label><input id="nombre" name="nombre" required autocomplete="name"></div>
      <div><label for="negocio">Negocio</label><input id="negocio" name="negocio" autocomplete="organization"></div>
    </div>
    <div class="row2">
      <div><label for="correo">Correo</label><input id="correo" name="correo" type="email" required autocomplete="email"></div>
      <div><label for="telefono">Teléfono</label><input id="telefono" name="telefono" type="tel" autocomplete="tel"></div>
    </div>
    <div><label for="product_interest">¿Qué te interesa?</label><select id="product_interest" name="product_interest">${opts}<option value="otro">Otra necesidad</option></select></div>
    <div><label for="mensaje">Mensaje</label><textarea id="mensaje" name="mensaje" placeholder="¿Qué quieres resolver?"></textarea></div>
    <div class="hp" aria-hidden="true"><label for="empresa_web">No llenar</label><input id="empresa_web" name="empresa_web" tabindex="-1" autocomplete="off"></div>
    <label class="consent"><input type="checkbox" name="consentimiento" required> <span>Acepto el <a href="/privacidad">aviso de privacidad</a> y que MUCA Apps me contacte sobre mi solicitud.</span></label>
    <div><button class="btn" type="submit">Enviar solicitud</button></div>
    <p class="form-msg" role="status"></p>
  </form>
  <aside>
    <div class="feat">
      <h3>Otros medios</h3>
      <div class="facts" style="grid-template-columns:1fr;margin-top:10px">
        <div><b>Correo</b><a href="mailto:contacto@mucaapps.com">contacto@mucaapps.com</a></div>
        <div><b>WhatsApp MUCA Apps</b><a href="https://wa.me/5216141034041">+52 614 103 4041</a></div>
      </div>
    </div>
    <p class="note" style="margin-top:16px">¿Buscas equipos STATIX o Incrustronic? Esos se atienden en <a href="https://statikaelectronics.com.mx" rel="noopener">Statika Electronics</a>.</p>
  </aside>
</div></section>`
});

// Legales
const legal = (path, title, desc, html) => layout({ path, title, desc, body: `<div class="wrap"><div class="doc"><h1>${title}</h1><p class="updated">Última actualización: ${HOY}</p>${html}</div></div>` });

pages['/privacidad'] = legal('/privacidad', 'Aviso de privacidad', 'Aviso de privacidad de MUCA Apps.', `
<h2>1. Responsable</h2>
<p>Juan Martín Romero Fernández, persona física con actividad empresarial que opera bajo la marca <b>MUCA Apps</b>, con domicilio en Chihuahua, Chihuahua, México, es responsable del tratamiento de los datos personales que se recaban a través de este sitio y de las aplicaciones de MUCA Apps, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares. Contacto: <a href="mailto:contacto@mucaapps.com">contacto@mucaapps.com</a>.</p>
<h2>2. Datos que tratamos</h2>
<ul>
<li><b>Contacto y clientes:</b> nombre, negocio, correo, teléfono, datos de facturación y datos de acceso a la cuenta.</li>
<li><b>Datos que un negocio conecta a MUCA CRM:</b> mensajes de WhatsApp que sus clientes le envían, número y nombre de perfil de quien escribe, y los datos que las personas llenan en los formularios de anuncios de Facebook o Instagram del negocio (por ejemplo nombre, teléfono, correo, ciudad y su interés).</li>
<li><b>Datos de operación del negocio</b> que el cliente registra en nuestras aplicaciones (gastos, cobros, documentos, contratos, expedientes, registros de campo), y datos fiscales para emitir comprobantes.</li>
</ul>
<p>Las aplicaciones que traten datos personales sensibles, como MUCA Health (datos de salud), contarán con un aviso de privacidad específico y solicitarán el consentimiento expreso correspondiente antes de tratarlos.</p>
<h2>3. Finalidades</h2>
<ul><li>Prestar el servicio contratado y dar soporte.</li><li>Responder solicitudes de información, demostraciones y pilotos.</li><li>Avisar sobre cambios del servicio y cobrar la suscripción.</li></ul>
<p>Los datos que un negocio registra o conecta se usan únicamente para prestarle el servicio a ese negocio. Cada negocio ve solo su propia información.</p>
<h2>4. Datos de las plataformas de Meta</h2>
<p>Cuando un negocio conecta su cuenta de WhatsApp Business o su página de Facebook, MUCA CRM recibe datos a través de las API de Meta y los trata conforme a las Condiciones de la Plataforma de Meta. <b>No vendemos estos datos, no los compartimos con terceros para publicidad y no los usamos para fines distintos a prestar el servicio al negocio que los conectó.</b> El negocio puede desconectar sus cuentas en cualquier momento.</p>
<h2>5. Transferencias y encargados</h2>
<p>No transferimos datos personales a terceros, salvo a los proveedores necesarios para operar el servicio (alojamiento y bases de datos, Meta para mensajería y el proveedor autorizado de certificación de CFDI), que actúan por nuestra cuenta, y a las autoridades cuando la ley lo exija.</p>
<h2>6. Conservación y eliminación</h2>
<p>Conservamos los datos mientras la cuenta esté activa o mientras la ley lo exija. Para solicitar el borrado consulta <a href="/eliminacion-de-datos">Eliminación de datos</a>.</p>
<h2>7. Derechos ARCO</h2>
<p>Puedes solicitar el acceso, rectificación, cancelación u oposición al tratamiento de tus datos, o revocar tu consentimiento, escribiendo a <a href="mailto:contacto@mucaapps.com">contacto@mucaapps.com</a> con tu nombre, tu solicitud y un medio para responderte. Responderemos en un plazo máximo de 20 días hábiles. Si eres cliente de un negocio que usa MUCA CRM, también puedes dirigirte directamente a ese negocio.</p>
<h2>8. Cambios</h2>
<p>Publicaremos cualquier cambio en esta página con su fecha de actualización.</p>`);

pages['/terminos'] = legal('/terminos', 'Términos del servicio', 'Términos del servicio de MUCA Apps.', `
<h2>1. Quién presta el servicio</h2>
<p>Las aplicaciones de MUCA Apps son desarrolladas y operadas por Juan Martín Romero Fernández, persona física con actividad empresarial, bajo la marca MUCA Apps, en Chihuahua, México.</p>
<h2>2. El servicio</h2>
<p>MUCA Apps ofrece software por suscripción, demostraciones y pilotos. Las funciones disponibles dependen de cada aplicación, de su etapa y del plan o acuerdo contratado. Una ficha informativa en este sitio no implica que la aplicación esté disponible para contratación general.</p>
<h2>3. Cuentas conectadas</h2>
<p>Al conectar tu número de WhatsApp Business o tu página de Facebook a MUCA CRM, autorizas que la aplicación reciba y envíe mensajes y lea los formularios de tus anuncios en tu nombre, solo para prestarte el servicio. Eres responsable de usar WhatsApp y Facebook conforme a las políticas de Meta, incluido obtener el consentimiento de tus clientes para contactarlos. Puedes desconectar tus cuentas cuando quieras.</p>
<h2>4. Revisión humana</h2>
<p>Las funciones de asistencia e inteligencia apoyan, pero no sustituyen, el criterio de profesionales (contables, legales, médicos o agronómicos). Las decisiones finales son del usuario.</p>
<h2>5. Uso correcto</h2>
<p>No está permitido usar las aplicaciones para enviar mensajes no solicitados, para actividades ilegales ni para infringir derechos de terceros. Podemos suspender cuentas que incumplan estos términos o las políticas de Meta.</p>
<h2>6. Privacidad</h2>
<p>El tratamiento de datos personales se rige por el <a href="/privacidad">Aviso de privacidad</a>.</p>
<h2>7. Cambios y contacto</h2>
<p>Podemos actualizar estos términos y lo indicaremos en esta página. Dudas: <a href="mailto:contacto@mucaapps.com">contacto@mucaapps.com</a>.</p>`);

pages['/eliminacion-de-datos'] = legal('/eliminacion-de-datos', 'Eliminación de datos', 'Cómo solicitar la eliminación de tus datos en MUCA Apps, incluidos los datos recibidos de WhatsApp, Facebook o Instagram.', `
<p>Puedes pedir que borremos los datos que MUCA Apps tiene sobre ti o sobre tu negocio, incluidos los datos recibidos de WhatsApp, Facebook o Instagram.</p>
<h2>Si eres un negocio que usa nuestras aplicaciones</h2>
<ol>
<li>Escribe a <a href="mailto:contacto@mucaapps.com?subject=Eliminar%20mis%20datos">contacto@mucaapps.com</a> con el asunto <b>"Eliminar mis datos"</b>, desde el correo registrado en tu cuenta.</li>
<li>Indica el nombre del negocio y si quieres borrar toda la cuenta o solo los datos conectados de WhatsApp o Facebook.</li>
<li>Confirmaremos la solicitud y eliminaremos los datos en un plazo máximo de 30 días. Te avisaremos por correo cuando esté hecho.</li>
</ol>
<p>También puedes quitar el acceso de MUCA CRM desde Facebook en <b>Configuración y privacidad → Configuración → Integraciones comerciales</b>. Al hacerlo dejaremos de recibir datos nuevos.</p>
<h2>Si eres cliente de un negocio que usa MUCA CRM</h2>
<p>Escribe a <a href="mailto:contacto@mucaapps.com?subject=Eliminar%20mis%20datos">contacto@mucaapps.com</a> con tu número de WhatsApp o el correo que usaste en el formulario, y el nombre del negocio con el que tuviste contacto. Borraremos tus datos de ese negocio en un plazo máximo de 30 días.</p>
<h2>Qué conservamos</h2>
<p>Solo la información que la ley nos obliga a guardar, como comprobantes fiscales (CFDI), durante el plazo legal.</p>`);

pages['/404'] = layout({ path: '/404', title: 'Página no encontrada', desc: 'La página que buscas no existe.', body: `<div class="page-hero"><div class="wrap"><h1>Página no encontrada</h1><p>Revisa la dirección o vuelve al <a href="/">inicio</a>.</p></div></div>` });

// Escribir
if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out, { recursive: true });
for (const [path, html] of Object.entries(pages)) {
  // Cada ruta como carpeta/index.html para que /soluciones y /soluciones/<app> convivan.
  const file = path === '/' ? 'index.html' : path === '/404' ? '404.html' : `${path.slice(1)}/index.html`;
  mkdirSync(dirname(join(out, file)), { recursive: true });
  writeFileSync(join(out, file), html);
}
copyFileSync(join(root, 'src/styles.css'), join(out, 'styles.css'));
copyFileSync(join(root, 'src/app.js'), join(out, 'app.js'));
writeFileSync(join(out, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="#0d1b33"/>${mark.replace(/<svg[^>]*>|<\/svg>/g, '')}</svg>`);
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
const urls = Object.keys(pages).filter(p => p !== '/404');
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u === '/' ? '/' : u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`OK: ${Object.keys(pages).length} páginas en dist/`);
