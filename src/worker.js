// Worker de bygadeba.com: sirve la web estática y añade a cada página
// (inicio, categorías, piezas, encargos, cómo funciona) su título, descripción,
// datos estructurados y un texto que Google puede leer sin ejecutar JavaScript.
const SITE = 'https://bygadeba.com';
const CATS = {
  largos:    { path: '/pendientes-largos', h1: 'Pendientes largos hechos a mano', title: 'Pendientes largos hechos a mano', sing: 'Pendientes largos',
    intro: 'Pendientes largos hechos a mano en acero inoxidable, con perlas, nácar, vidrio y resina. Ligeros y con movimiento, para el día a día, una boda o una noche de fiesta.' },
  aros:      { path: '/pendientes-de-aro', h1: 'Pendientes de aro hechos a mano', title: 'Pendientes de aro hechos a mano', sing: 'Pendientes de aro',
    intro: 'Pendientes de aro hechos a mano en acero inoxidable dorado o plateado, con charms de perla, piedras y cristal. Cómodos y fáciles de llevar a diario.' },
  cortos:    { path: '/pendientes-cortos', h1: 'Pendientes cortos hechos a mano', title: 'Pendientes cortos hechos a mano', sing: 'Pendientes cortos',
    intro: 'Pendientes cortos hechos a mano: botones, eslabones y pequeñas piezas de nácar, perla y vidrio para llevar todos los días.' },
  collares:  { path: '/collares', h1: 'Collares hechos a mano', title: 'Collares hechos a mano', sing: 'Collar',
    intro: 'Collares hechos a mano en acero inoxidable con perlas, conchas y piedras, pensados para combinar con los pendientes de la colección.' },
  pulseras:  { path: '/pulseras', h1: 'Pulseras hechas a mano', title: 'Pulseras hechas a mano', sing: 'Pulsera',
    intro: 'Pulseras hechas a mano en acero inoxidable con perlas y charms, delicadas para llevar solas o con otras.' },
  conjuntos: { path: '/conjuntos', h1: 'Conjuntos de joyas hechos a mano', title: 'Conjuntos de collar y pendientes hechos a mano', sing: 'Conjunto',
    intro: 'Conjuntos de collar o pulsera con sus pendientes a juego, hechos a mano. Un regalo pensado de principio a fin.' },
};
const PAGES = {
  '/encargos': { title: 'Encargos con historia: joyas personalizadas hechas a mano', h1: 'Encargos con historia',
    desc: 'Joyas personalizadas hechas a mano a partir de piedras, perlas o piezas con historia. Cuéntame tu idea y la convertimos en unos pendientes únicos.' },
  '/como-funciona': { title: 'Cómo hacer un pedido', h1: '¿Cómo hacer un pedido en ByGadeba?',
    desc: 'Cómo pedir tus pendientes hechos a mano: prepara tu pedido en la web y envíamelo por Instagram o email. Envío incluido a toda España.' },
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cut = (s, n) => { s = String(s).replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…'; };
const isPiece = p => p && p.status !== 'off';
const catOf = p => (p.tags || []).find(t => CATS[t]) || 'largos';
const mainCat = p => (p.tags || []).includes('conjuntos') ? 'conjuntos' : catOf(p);
const pieceUrl = p => `/pieza/${p.id}`;
const abs = (path) => SITE + path;
const img = s => s && !String(s).startsWith('data:') ? abs('/' + String(s).replace(/^\//, '')) : '';
const imgs = p => [p.img, ...(Array.isArray(p.img2) ? p.img2 : [p.img2])].map(img).filter(Boolean);

function productLd(p) {
  const url = abs(pieceUrl(p));
  return {
    '@type': 'Product', '@id': url + '#producto', name: `${p.name} · ${p.sub || ''}`.trim().replace(/ ·$/, ''), sku: p.id,
    description: p.desc, image: imgs(p), url, brand: { '@type': 'Brand', name: 'ByGadeba' },
    material: 'Acero inoxidable', category: CATS[mainCat(p)].sing,
    offers: p.price ? {
      '@type': 'Offer', url, price: String(p.price), priceCurrency: 'EUR',
      availability: p.status === 'ok' ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: 'ByGadeba' },
      shippingDetails: { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'EUR' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'ES' },
        deliveryTime: { '@type': 'ShippingDeliveryTime',
          handlingTime: { '@type': 'QuantitativeValue', minValue: 7, maxValue: 7, unitCode: 'DAY' },
          transitTime: { '@type': 'QuantitativeValue', minValue: 3, maxValue: 7, unitCode: 'DAY' } } },
      hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'ES',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 14,
        returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility' },
    } : undefined,
  };
}
const crumbs = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })) });
const itemList = (ps, name) => ({ '@type': 'ItemList', name, itemListElement: ps.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(pieceUrl(p)), name: p.name })) });
const linkList = ps => `<ul>${ps.map(p => `<li><a href="${pieceUrl(p)}">${esc(p.name)}</a> · ${esc(p.sub || '')}${p.price ? ` · ${p.price} €` : ''}</li>`).join('')}</ul>`;
const catNav = () => `<nav aria-label="Categorías"><ul>${Object.values(CATS).map(c => `<li><a href="${c.path}">${esc(c.h1)}</a></li>`).join('')}<li><a href="/encargos">Encargos con historia</a></li><li><a href="/como-funciona">Cómo hacer un pedido</a></li></ul></nav>`;

function build(path, D) {
  const ps = (D.pieces || []).filter(isPiece);
  const ld = [{ '@type': 'WebSite', '@id': SITE + '/#web', name: 'ByGadeba', alternateName: ['ByGdB', 'By Gadeba'], url: SITE + '/', inLanguage: 'es-ES' }];
  let m;
  if (path === '/') {
    ld.push(itemList(ps, 'Catálogo ByGadeba'));
    return { title: 'ByGadeba · Pendientes y joyas hechos a mano en España', desc: 'Pendientes, collares y pulseras hechos a mano en España por ByGadeba. Piezas únicas en dorado o plateado, con perlas, nácar y piedras. Envío incluido.',
      image: SITE + '/og-image.jpg', ld,
      body: `<h1>Pendientes hechos a mano</h1><p>${esc(D.h2 || '')}. Pendientes, collares y pulseras hechos a mano en España por ByGadeba, en acero inoxidable dorado o plateado, con perlas, nácar, vidrio y piedras.</p>${catNav()}<h2>Catálogo</h2>${linkList(ps)}` };
  }
  if (PAGES[path]) {
    const pg = PAGES[path];
    ld.push(crumbs([['Inicio', '/'], [pg.h1, path]]));
    let extra = '';
    if (path === '/encargos') extra = (D.encargos || []).map(e => `<h2>${esc(e.title)}</h2>${String(e.text || '').split(/\n\s*\n/).map(t => `<p>${esc(t)}</p>`).join('')}`).join('');
    else extra = (D.opts || []).map(o => `<h2>${esc(o.title)}</h2><p>${esc(o.big)}</p><p>${esc(o.text)}</p>`).join('');
    return { title: `${pg.title} | ByGadeba`, desc: pg.desc, image: path === '/encargos' && D.encargos?.[0] ? img(D.encargos[0].img) : SITE + '/og-image.jpg', ld,
      body: `<h1>${esc(pg.h1)}</h1><p>${esc(pg.desc)}</p>${extra}${catNav()}` };
  }
  const ck = Object.keys(CATS).find(k => CATS[k].path === path);
  if (ck) {
    const c = CATS[ck], list = ps.filter(p => (p.tags || []).includes(ck));
    ld.push(crumbs([['Inicio', '/'], [c.h1, c.path]]), itemList(list, c.h1));
    return { title: `${c.title} | ByGadeba`, desc: cut(c.intro + ' Hechos a mano en España, envío incluido.', 158), image: list[0] ? img(list[0].img) : SITE + '/og-image.jpg', ld,
      body: `<h1>${esc(c.h1)}</h1><p>${esc(c.intro)}</p>${linkList(list)}${catNav()}` };
  }
  if ((m = path.match(/^\/pieza\/([a-z0-9-]+)$/))) {
    const p = ps.find(x => x.id === m[1]);
    if (!p) return null;
    const c = CATS[mainCat(p)];
    ld.push(productLd(p), crumbs([['Inicio', '/'], [c.h1, c.path], [p.name, pieceUrl(p)]]));
    const name = `${p.name} · ${c.sing}${p.sub ? ' ' + p.sub.toLowerCase() : ''}`;
    const metal = p.metal === 'd' ? 'Solo en dorado.' : p.metal === 'p' ? 'En plateado.' : 'Disponible en dorado y plateado.';
    const desc = cut(`${p.desc} ${metal} Hecho a mano en España${p.price ? `, ${p.price} € con envío incluido` : ''}.`, 158);
    const related = ps.filter(x => x.id !== p.id && (x.tags || []).includes(mainCat(p))).slice(0, 8);
    return { title: `${name} | ByGadeba`, desc, image: imgs(p)[0], ld, type: 'product', price: p.price,
      body: `<nav aria-label="Ruta"><a href="/">Inicio</a> › <a href="${c.path}">${esc(c.h1)}</a> › ${esc(p.name)}</nav><h1>${esc(name)}</h1>${imgs(p)[0] ? `<img src="${esc(imgs(p)[0])}" alt="${esc(name)}" width="600" height="750">` : ''}<p>${esc(p.desc)}</p><p>${esc(metal)}${p.price ? ` Precio: ${p.price} €, envío incluido a toda España.` : ''}${p.status !== 'ok' ? ' Ahora mismo sin stock.' : ''}</p><h2>Más ${esc(c.h1.toLowerCase())}</h2>${linkList(related)}` };
  }
  return null;
}

function inject(html, path, page) {
  const url = abs(path === '/' ? '/' : path);
  const set = (re, val) => { html = html.replace(re, val); };
  set(/<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`);
  set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(page.desc)}">\n<meta name="robots" content="index,follow,max-image-preview:large">`);
  set(/<meta property="og:type" content="[^"]*">/, `<meta property="og:type" content="${page.type || 'website'}">`);
  set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(page.title)}">`);
  set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(page.desc)}">`);
  set(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${esc(page.image || SITE + '/og-image.jpg')}">`);
  set(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  set(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  set(/<meta name="twitter:card" content="[^"]*">/, `<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(page.title)}">\n<meta name="twitter:description" content="${esc(page.desc)}">\n<meta name="twitter:image" content="${esc(page.image || SITE + '/og-image.jpg')}">${page.price ? `\n<meta property="product:price:amount" content="${page.price}">\n<meta property="product:price:currency" content="EUR">` : ''}`);
  set(/<\/head>/, `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': page.ld }).replace(/</g, '\\u003c')}</script>\n</head>`);
  set(/<div id="app">[\s\S]*?<\/div><\/div>/, `<div id="app"><div class="seo">${page.body}</div></div>`);
  return html;
}

function sitemap(D) {
  const ps = (D.pieces || []).filter(isPiece);
  const today = new Date().toISOString().slice(0, 10);
  const u = (path, pri, images = []) => `<url><loc>${abs(path)}</loc><lastmod>${today}</lastmod><priority>${pri}</priority>${images.map(i => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`).join('')}</url>`;
  const cats = Object.keys(CATS).filter(k => ps.some(p => (p.tags || []).includes(k)));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
    [u('/', '1.0'), ...cats.map(k => u(CATS[k].path, '0.8')), u('/encargos', '0.7', (D.encargos || []).map(e => img(e.img)).filter(Boolean)), u('/como-funciona', '0.5'),
     ...ps.map(p => u(pieceUrl(p), '0.6', imgs(p).slice(0, 3)))].join('\n') + '\n</urlset>\n';
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
      url.pathname = url.pathname.replace(/\/+$/, '');
      return Response.redirect(url.toString(), 301);
    }
    const path = url.pathname;
    const getData = async () => (await env.ASSETS.fetch(new Request(url.origin + '/datos/catalogo.json'))).json();
    try {
      if (path === '/sitemap.xml') {
        return new Response(sitemap(await getData()), { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
      }
      const D = await getData();
      const page = build(path, D);
      if (!page) {
        const nf = await env.ASSETS.fetch(new Request(url.origin + '/404.html'));
        return new Response(await nf.text(), { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } });
      }
      const base = await env.ASSETS.fetch(new Request(url.origin + '/'));
      const html = inject(await base.text(), path, page);
      return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' } });
    } catch (e) {
      return env.ASSETS.fetch(request);
    }
  },
};
