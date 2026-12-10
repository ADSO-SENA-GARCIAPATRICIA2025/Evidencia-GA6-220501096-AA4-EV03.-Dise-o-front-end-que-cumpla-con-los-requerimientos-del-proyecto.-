/* ==========================================================================
   FOOTSY · Interfaz compartida: iconos, barra superior/inferior, avisos,
   tarjeta de producto y hoja de selección de talla
   ========================================================================== */
(function () {
  'use strict';
  var F = window.Footsy, esc = F.esc, money = F.money;

  /* Iconos (estilo línea, 24×24) ----------------------------------------- */
  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    bag: '<path d="M6 7h12l1 13H5z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    chev: '<path d="m9 18 6-6-6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    star: '<path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.7 7.7A16.6 16.6 0 0 0 2 12s3.5 6 10 6c1.7 0 3.2-.4 4.5-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    package: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    truck: '<path d="M2 6h11v10H2zM13 10h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    dumbbell: '<path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/>',
    city: '<path d="M3 21h18M5 21V9l5-3v15M14 21V4l5 3v14M8 12h0M8 16h0M17 11h0M17 15h0"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v5M12 18h.01"/>',
    ruler: '<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    bank: '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8h14v-8M8 8a2.5 2.5 0 1 1 4-2c0 1.2-.5 2-1 2M16 8a2.5 2.5 0 1 0-4-2"/>'
  };
  function icon(name, cls) { return '<svg class="i ' + (cls || '') + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>'; }
  function sprite() {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
    Object.keys(ICONS).forEach(function (k) { s += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + ICONS[k] + '</symbol>'; });
    return s + '</defs></svg>';
  }

  /* Configuración de pantallas ------------------------------------------ */
  var PAGES = {
    home:           { tab: 'home',      title: 'Home',            kind: 'tab' },
    catalogo:       { tab: 'catalogo',  title: 'Catálogo',        kind: 'tab' },
    busqueda:       { tab: 'busqueda',  title: 'Búsqueda',        kind: 'tab' },
    favoritos:      { tab: 'favoritos', title: 'Favoritos',       kind: 'tab' },
    perfil:         { tab: 'perfil',    title: 'Mi perfil',       kind: 'tab', auth: true },
    producto:       { tab: 'catalogo',  title: 'Detalle',         kind: 'inner', back: 'catalogo.html' },
    carrito:        { tab: '',          title: 'Carrito',         kind: 'inner', back: 'catalogo.html', noCart: true },
    checkout:       { tab: '',          title: 'Checkout',        kind: 'inner', back: 'carrito.html', noCart: true, auth: true },
    pedidos:        { tab: 'perfil',    title: 'Mis pedidos',     kind: 'inner', back: 'perfil.html', auth: true },
    notificaciones: { tab: 'perfil',    title: 'Notificaciones',  kind: 'inner', back: 'perfil.html', auth: true },
    guia:           { kind: 'doc' },
    mapa:           { kind: 'doc' }
  };
  var TABS = [
    { id: 'home',      label: 'Home',     href: 'home.html',      icon: 'home' },
    { id: 'catalogo',  label: 'Catálogo', href: 'catalogo.html',  icon: 'grid' },
    { id: 'busqueda',  label: 'Búsqueda', href: 'busqueda.html',  icon: 'search' },
    { id: 'favoritos', label: 'Favoritos', href: 'favoritos.html', icon: 'heart' },
    { id: 'perfil',    label: 'Perfil',   href: 'perfil.html',    icon: 'user' }
  ];

  function qs(name) { return new URLSearchParams(location.search).get(name); }
  function initials(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join(''); }

  function renderShell() {
    var page = document.body.dataset.page, cfg = PAGES[page];
    document.body.insertAdjacentHTML('afterbegin', sprite() + '<a class="skip-link" href="#contenido">Saltar al contenido</a>');
    if (!cfg) { return; }
    var user = F.session.get();
    if (cfg.auth && !user) { location.replace('login.html?next=' + encodeURIComponent(page + '.html')); return; }
    var main = document.getElementById('contenido');

    var actions = '';
    if (cfg.kind === 'doc') {
      actions = '<a class="btn btn-primary btn-sm" href="home.html" style="margin-left:auto">Abrir la aplicación</a>';
      main.insertAdjacentHTML('beforebegin', '<header class="topbar"><div class="topbar-in"><a class="brand" href="home.html" aria-label="Footsy — Inicio"><img src="img/ui/logo-footsy-azul.svg" alt="Footsy" width="124" height="33"></a>' + actions + '</div></header>');
      return;
    }
    var inner = cfg.kind === 'inner';
    var left = inner
      ? '<a class="icon-btn mobile-only" href="' + cfg.back + '" data-back aria-label="Volver">' + icon('back') + '</a>'
      : '';
    var brand = '<a class="brand' + (inner ? ' only-desktop' : '') + '" href="home.html" aria-label="Footsy — Inicio"><img src="img/ui/logo-footsy-azul.svg" alt="Footsy" width="124" height="33"></a>';
    var nav = '<nav class="topnav" aria-label="Principal">' + TABS.filter(function (t) { return t.id !== 'perfil'; }).map(function (t) {
      return '<a href="' + t.href + '"' + (cfg.tab === t.id ? ' aria-current="page"' : '') + '>' + t.label + '</a>';
    }).join('') + '</nav>';
    var cartBtn = cfg.noCart ? '' : '<a class="icon-btn" href="carrito.html" aria-label="Carrito de compras">' + icon('bag') + '<span class="badge-count" data-cart-count aria-hidden="true"></span></a>';
    var bell = '<a class="icon-btn" href="notificaciones.html" aria-label="Notificaciones">' + icon('bell') + '<span class="badge-count" data-notif-count aria-hidden="true"></span></a>';
    var heart = '<a class="icon-btn only-desktop" href="favoritos.html" aria-label="Favoritos">' + icon('heart') + '</a>';
    var profile = user
      ? '<a class="avatar-btn only-desktop" href="perfil.html" aria-label="Mi perfil: ' + esc(user.nombre) + '">' + esc(initials(user.nombre)) + '</a>'
      : '<a class="btn btn-primary btn-sm only-desktop" href="login.html">Ingresar</a>';
    var title = '<p class="topbar-title" aria-hidden="true">' + esc(cfg.title) + '</p>';
    main.insertAdjacentHTML('beforebegin',
      '<header class="topbar"><div class="topbar-in">' + left + brand +
      (inner ? title : '<span class="topbar-spacer"></span>') + nav +
      '<div class="topbar-actions">' + heart + (page === 'notificaciones' ? '' : bell) + cartBtn + profile + '</div></div></header>');

    var tabbar = '<nav class="tabbar" aria-label="Navegación principal"><ul>' + TABS.map(function (t) {
      var href = t.id === 'perfil' && !user ? 'login.html' : t.href;
      return '<li><a href="' + href + '"' + (cfg.tab === t.id ? ' aria-current="page"' : '') + '>' + icon(t.icon) + '<span>' + t.label + '</span></a></li>';
    }).join('') + '</ul></nav>';
    var footer = '<footer class="footer"><div class="footer-in"><div><img src="img/ui/logo-footsy-blanco.svg" alt="Footsy" width="124" height="33"><p>Where every step feels right. Calzado deportivo y urbano para tu día a día.</p></div>' +
      '<nav aria-label="Pie de página"><a href="catalogo.html">Catálogo</a><a href="pedidos.html">Mis pedidos</a><a href="guia-estilos.html">Guía de estilos</a><a href="mapa-navegacion.html">Mapa de navegación</a></nav></div><small>© 2026 Footsy · Prototipo de interfaz gráfica GA6-220501096-AA3-EV03 · SENA</small></footer>';
    main.insertAdjacentHTML('afterend', footer + tabbar + '<div class="toast-region" id="toasts" role="status" aria-live="polite"></div>');

    var back = document.querySelector('[data-back]');
    if (back) {
      back.addEventListener('click', function (e) {
        try { if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); } } catch (err) { /* usa el enlace */ }
      });
    }
    updateBadges();
    document.addEventListener('footsy:change', updateBadges);
  }

  function updateBadges() {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { var n = F.cart.count(); el.textContent = n > 9 ? '9+' : (n || ''); el.dataset.n = n; });
    document.querySelectorAll('[data-notif-count]').forEach(function (el) { var n = F.session.get() ? F.notifs.unread() : 0; el.textContent = n || ''; el.dataset.n = n; });
  }

  /* Avisos (toast) ------------------------------------------------------ */
  function toast(msg, action, opts) {
    var box = document.getElementById('toasts'); if (!box) { return; }
    var t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = ((opts && opts.noIcon) ? '' : icon('check')) + '<span>' + esc(msg) + '</span>' + (action ? (action.href ? '<a href="' + action.href + '">' + esc(action.text) + '</a>' : '<button type="button" data-act>' + esc(action.text) + '</button>') : '');
    var act = t.querySelector('[data-act]'); if (act && action.onClick) { act.addEventListener('click', function () { action.onClick(); t.remove(); }); }
    box.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 260); }, 3600);
  }

  /* Tarjeta de producto ------------------------------------------------- */
  function badgeFor(p) { var d = F.descuento(p); return d ? '-' + d + '%' : (p.nuevo ? 'Nuevo' : ''); }
  function card(p) {
    var b = badgeFor(p), fav = F.favs.has(p.id), sold = F.stockTotal(p) === 0;
    return '<article class="product-card">' +
      '<div class="thumb"><img src="' + p.imgs[0] + '" alt="' + esc(p.marca + ' ' + p.nombre) + '" loading="lazy" style="object-position:' + p.pos + '">' + (b ? '<span class="badge">' + b + '</span>' : '') + '</div>' +
      '<button type="button" class="fav" data-fav="' + p.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de favoritos: ' : 'Añadir a favoritos: ') + esc(p.nombre) + '">' + icon('heart') + '</button>' +
      '<div class="info"><span class="brand">' + esc(p.marca) + '</span><a class="name" href="producto.html?id=' + p.id + '">' + esc(p.nombre) + '</a>' +
      '<div class="price-row"><div><span class="price">' + money(p.precio) + '</span>' + (p.precioAntes ? '<span class="price-old">' + money(p.precioAntes) + '</span>' : '') + '</div>' +
      (sold ? '<span class="t-small t-muted">Agotado</span>' : '<button type="button" class="quick-add" data-add="' + p.id + '" aria-label="Añadir al carrito: ' + esc(p.nombre) + '">' + icon('plus') + '</button>') +
      '</div></div></article>';
  }

  /* Hoja de selección de talla ----------------------------------------- */
  function openSizeSheet(id) {
    var p = F.producto(id); if (!p) { return; }
    var dlg = document.getElementById('size-sheet');
    if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'size-sheet'; dlg.className = 'sheet'; dlg.setAttribute('aria-labelledby', 'size-sheet-title'); document.body.appendChild(dlg); }
    var chosen = null;
    dlg.innerHTML = '<div class="sheet-grip"></div><div class="sheet-body">' +
      '<div class="sheet-head"><h2 id="size-sheet-title" style="font-size:20px">Elige tu talla</h2><button type="button" class="icon-btn" data-close aria-label="Cerrar">' + icon('close') + '</button></div>' +
      '<div class="row-item" style="box-shadow:none;background:var(--gray-50);grid-template-columns:72px 1fr"><div class="thumb" style="width:72px;height:72px"><img src="' + p.imgs[0] + '" alt="" style="object-position:' + p.pos + '"></div><div><p class="name">' + esc(p.nombre) + '</p><p class="price">' + money(p.precio) + '</p></div></div>' +
      '<div role="radiogroup" aria-label="Tallas disponibles" class="sizes">' + Object.keys(p.tallas).map(function (t) {
        return '<button type="button" role="radio" aria-checked="false" class="size-btn" data-size="' + t + '"' + (p.tallas[t] === 0 ? ' disabled aria-label="Talla ' + t + ', agotada"' : '') + '>' + t + '</button>';
      }).join('') + '</div>' +
      '<p class="field-error" id="size-err" role="alert" style="color:var(--error-text)"></p>' +
      '<button type="button" class="btn btn-primary btn-block" data-confirm>Añadir al carrito</button></div>';
    dlg.querySelector('[data-close]').onclick = function () { dlg.close(); };
    dlg.onclick = function (e) { if (e.target === dlg) { dlg.close(); } };
    dlg.querySelectorAll('[data-size]').forEach(function (b) {
      b.onclick = function () {
        chosen = Number(b.dataset.size);
        dlg.querySelectorAll('[data-size]').forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
        dlg.querySelector('#size-err').textContent = '';
      };
    });
    dlg.querySelector('[data-confirm]').onclick = function () {
      if (!chosen) { dlg.querySelector('#size-err').textContent = 'Selecciona una talla para continuar.'; return; }
      F.cart.add(p.id, chosen, 1); dlg.close();
      toast('Añadido: ' + p.nombre + ' · talla ' + chosen, { text: 'Ver carrito', href: 'carrito.html' });
    };
    if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
  }

  /* Acciones delegadas (favorito / añadir) ------------------------------ */
  document.addEventListener('click', function (e) {
    var fav = e.target.closest('[data-fav]');
    if (fav) {
      e.preventDefault();
      var id = Number(fav.dataset.fav), on = F.favs.toggle(id), p = F.producto(id);
      document.querySelectorAll('[data-fav="' + id + '"]').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
      toast(on ? p.nombre + ' guardado en favoritos' : p.nombre + ' quitado de favoritos', on ? { text: 'Ver', href: 'favoritos.html' } : null);
      return;
    }
    var add = e.target.closest('[data-add]');
    if (add) { e.preventDefault(); openSizeSheet(Number(add.dataset.add)); }
  });

  /* Formularios: utilidades de validación ------------------------------- */
  function setError(input, msg) {
    var f = input.closest('.field'); if (!f) { return; }
    var err = f.querySelector('.field-error');
    if (msg) { f.classList.add('has-error'); input.setAttribute('aria-invalid', 'true'); if (err) { err.textContent = msg; input.setAttribute('aria-describedby', err.id); } }
    else { f.classList.remove('has-error'); input.removeAttribute('aria-invalid'); }
  }
  function togglePass(btn) {
    var input = btn.parentElement.querySelector('input'), show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
    btn.innerHTML = icon(show ? 'eyeoff' : 'eye');
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-toggle-pass]'); if (b) { togglePass(b); } });

  window.FootsyUI = { icon: icon, toast: toast, card: card, openSizeSheet: openSizeSheet, qs: qs, setError: setError, initials: initials, badgeFor: badgeFor, PAGES: PAGES, updateBadges: updateBadges };
  document.addEventListener('DOMContentLoaded', renderShell);
})();
