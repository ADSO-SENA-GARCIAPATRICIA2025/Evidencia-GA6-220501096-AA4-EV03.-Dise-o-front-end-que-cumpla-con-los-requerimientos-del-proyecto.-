/* ==========================================================================
   FOOTSY · Controladores de cada pantalla
   ========================================================================== */
(function () {
  'use strict';
  var F = window.Footsy, U = window.FootsyUI, D = F.D, esc = F.esc, money = F.money, icon = U.icon;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function catName(id) { var c = D.categorias.filter(function (x) { return x.id === id; })[0]; return c ? c.nombre : id; }
  function openDialog(d) { if (typeof d.showModal === 'function') { d.showModal(); } else { d.setAttribute('open', ''); } }
  function stars(r) { return '<span class="rating" aria-label="Calificación ' + r.toString().replace('.', ',') + ' de 5">' + icon('star') + r.toFixed(1).replace('.', ',') + '</span>'; }
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var P = {};

  /* 1 · Splash ------------------------------------------------------------ */
  P.splash = function () {
    var dest = F.session.get() ? 'home.html' : (F.flags.get('onboarded') ? 'login.html' : 'onboarding.html');
    var skip = $('#skip'); skip.href = dest;
    var t = setTimeout(function () { location.href = dest; }, 2600);
    skip.addEventListener('click', function () { clearTimeout(t); });
  };

  /* 2 · Onboarding ---------------------------------------------------------- */
  P.onboarding = function () {
    var track = $('#onb-track'), slides = $$('.onb-slide'), n = slides.length, i = 0, pager = $('#pager'), next = $('#onb-next');
    pager.innerHTML = slides.map(function (s, k) { return '<button type="button" aria-label="Ir a la pantalla ' + (k + 1) + ' de ' + n + '"></button>'; }).join('');
    function finish() { F.flags.set('onboarded', true); location.href = 'login.html'; }
    function go(k) {
      i = Math.max(0, Math.min(n - 1, k));
      track.style.transform = 'translateX(-' + (i * 100) + '%)';
      $$('button', pager).forEach(function (b, j) { b.setAttribute('aria-current', String(j === i)); });
      slides.forEach(function (s, j) { s.setAttribute('aria-hidden', String(j !== i)); if ('inert' in s) { s.inert = j !== i; } });
      next.textContent = i === n - 1 ? 'Comenzar' : 'Siguiente';
    }
    next.addEventListener('click', function () { if (i === n - 1) { finish(); } else { go(i + 1); } });
    $('#onb-skip').addEventListener('click', finish);
    pager.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { go($$('button', pager).indexOf(b)); } });
    var x0 = null, area = $('.onb-slides');
    area.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    area.addEventListener('pointerup', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 50) { go(i + (e.clientX < x0 ? 1 : -1)); } x0 = null; });
    document.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(i + 1); } if (e.key === 'ArrowLeft') { go(i - 1); } });
    go(0);
  };

  /* 3 · Inicio de sesión ---------------------------------------------------- */
  function safeNext(n) { return n && /^[a-z-]+\.html(\?[\w=&%.\-]*)?$/i.test(n) ? n : 'home.html'; }
  function nameFromEmail(e) { return e.split('@')[0].replace(/[0-9]+/g, ' ').replace(/[._\-]+/g, ' ').trim().split(/\s+/).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ') || 'Cliente Footsy'; }

  P.login = function () {
    if (F.session.get()) { location.replace('home.html'); return; }
    var form = $('#form-login'), email = $('#email'), pass = $('#password'), next = safeNext(U.qs('next'));
    function vEmail() { var ok = EMAIL_RE.test(email.value.trim()); U.setError(email, ok ? '' : (email.value.trim() ? 'Escribe un correo válido, por ejemplo nombre@correo.com.' : 'Ingresa tu correo electrónico.')); return ok; }
    function vPass() { var ok = pass.value.length >= 6; U.setError(pass, ok ? '' : (pass.value ? 'La contraseña debe tener al menos 6 caracteres.' : 'Ingresa tu contraseña.')); return ok; }
    email.addEventListener('blur', vEmail); pass.addEventListener('blur', vPass);
    email.addEventListener('input', function () { if (email.getAttribute('aria-invalid')) { vEmail(); } });
    pass.addEventListener('input', function () { if (pass.getAttribute('aria-invalid')) { vPass(); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var a = vEmail(), b = vPass();
      if (!a || !b) { (a ? pass : email).focus(); return; }
      var mail = email.value.trim().toLowerCase(), known = F.profiles.get(mail);
      F.session.login(known || { nombre: nameFromEmail(mail), email: mail, telefono: '', nacimiento: '' });
      location.href = next;
    });
    $('#demo-login').addEventListener('click', function () { F.session.login(D.usuarioDemo); location.href = next; });
    $$('[data-social]').forEach(function (b) { b.addEventListener('click', function () { U.toast('Demostración: el acceso con ' + b.dataset.social + ' no está conectado en este prototipo.', null, { noIcon: true }); }); });
    var dlg = $('#dlg-recover');
    $('#open-recover').addEventListener('click', function () { $('#recover-ok').hidden = true; $('#form-recover').hidden = false; openDialog(dlg); });
    $$('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
    $('#form-recover').addEventListener('submit', function (e) {
      e.preventDefault(); var r = $('#recover-email'), ok = EMAIL_RE.test(r.value.trim());
      U.setError(r, ok ? '' : 'Escribe un correo válido para enviarte el enlace.');
      if (ok) { $('#form-recover').hidden = true; $('#recover-ok').hidden = false; }
    });
  };

  /* 4 · Registro -------------------------------------------------------------- */
  P.registro = function () {
    var f = $('#form-registro'), nombre = $('#nombre'), email = $('#email'), tel = $('#telefono'), pass = $('#password'), pass2 = $('#password2'), terms = $('#terminos');
    function score(p) { var s = 0; if (p.length >= 8) { s++; } if (/[a-z]/.test(p) && /[A-Z]/.test(p)) { s++; } if (/\d/.test(p)) { s++; } if (/[^A-Za-z0-9]/.test(p)) { s++; } return s; }
    var v = {
      nombre: function () { var ok = nombre.value.trim().length >= 3; U.setError(nombre, ok ? '' : 'Escribe tu nombre completo (mínimo 3 letras).'); return ok; },
      email: function () { var ok = EMAIL_RE.test(email.value.trim()); U.setError(email, ok ? '' : 'Escribe un correo válido, por ejemplo nombre@correo.com.'); return ok; },
      tel: function () { var ok = /^3\d{9}$/.test(tel.value.replace(/[\s-]/g, '')); U.setError(tel, ok ? '' : 'Ingresa un celular de 10 dígitos que empiece por 3.'); return ok; },
      pass: function () { var p = pass.value, ok = p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p); U.setError(pass, ok ? '' : 'Usa mínimo 8 caracteres, con letras y números.'); return ok; },
      pass2: function () { var ok = pass2.value === pass.value && pass2.value !== ''; U.setError(pass2, ok ? '' : 'Las contraseñas no coinciden.'); return ok; },
      terms: function () { var ok = terms.checked; $('#err-terminos').hidden = ok; return ok; }
    };
    nombre.addEventListener('blur', v.nombre); email.addEventListener('blur', v.email); tel.addEventListener('blur', v.tel);
    pass.addEventListener('blur', v.pass); pass2.addEventListener('blur', v.pass2);
    pass.addEventListener('input', function () { $('#strength').dataset.level = pass.value ? Math.max(1, score(pass.value)) : 0; if (pass2.value) { v.pass2(); } });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var checks = [['nombre', nombre], ['email', email], ['tel', tel], ['pass', pass], ['pass2', pass2], ['terms', terms]].map(function (c) { return [v[c[0]](), c[1]]; });
      var bad = checks.filter(function (c) { return !c[0]; })[0];
      if (bad) { bad[1].focus(); return; }
      var u = { nombre: nombre.value.trim(), email: email.value.trim().toLowerCase(), telefono: tel.value.trim(), nacimiento: '' };
      F.profiles.set(u.email, u); F.session.login(u);
      location.href = 'home.html?bienvenida=1';
    });
  };

  /* 5 · Home ------------------------------------------------------------------ */
  P.home = function () {
    var u = F.session.get();
    $('#home-hello').textContent = u ? 'Hola, ' + u.nombre.split(' ')[0] : 'Bienvenido a Footsy';
    $('#cat-grid').innerHTML = D.categorias.map(function (c) { return '<a class="cat-tile" href="catalogo.html?cat=' + c.id + '"><span class="cat-ico">' + icon(c.icono) + '</span><span>' + c.nombre + '</span></a>'; }).join('');
    $('#dest').innerHTML = D.productos.filter(function (p) { return p.destacado; }).map(U.card).join('');
    $('#ofertas').innerHTML = D.productos.filter(function (p) { return p.precioAntes; }).map(U.card).join('');
    if (U.qs('bienvenida') && u) { U.toast('¡Cuenta creada! Te damos la bienvenida, ' + u.nombre.split(' ')[0] + '.'); history.replaceState(null, '', 'home.html'); }
  };

  /* 6 · Catálogo -------------------------------------------------------------- */
  P.catalogo = function () {
    var cat = U.qs('cat'), state = { cat: D.categorias.some(function (c) { return c.id === cat; }) ? cat : 'todos', sort: 'destacados' };
    var chips = $('#cat-chips'), grid = $('#grid'), count = $('#count');
    chips.innerHTML = [{ id: 'todos', nombre: 'Todos' }].concat(D.categorias).map(function (c) { return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="false">' + c.nombre + '</button>'; }).join('');
    function render() {
      $$('[data-cat]', chips).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)); });
      var list = D.productos.filter(function (p) { return state.cat === 'todos' || p.categoria === state.cat; });
      var sorts = { precio_asc: function (a, b) { return a.precio - b.precio; }, precio_desc: function (a, b) { return b.precio - a.precio; }, nombre: function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); } };
      if (sorts[state.sort]) { list = list.slice().sort(sorts[state.sort]); }
      grid.innerHTML = list.length ? list.map(U.card).join('') : '<div class="empty" style="grid-column:1/-1"><span class="ico">' + icon('search') + '</span><h3>Aún no hay modelos en esta categoría</h3><p>Prueba con otra categoría o explora todo el catálogo.</p><button class="btn btn-primary" data-cat="todos">Ver todo</button></div>';
      count.textContent = list.length + (list.length === 1 ? ' modelo' : ' modelos') + (state.cat !== 'todos' ? ' en ' + catName(state.cat) : '');
    }
    document.addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (b) { state.cat = b.dataset.cat; render(); } });
    $('#sort').addEventListener('change', function (e) { state.sort = e.target.value; render(); });
    render();
  };

  /* 7 · Búsqueda -------------------------------------------------------------- */
  P.busqueda = function () {
    var sizes = {}; D.productos.forEach(function (p) { Object.keys(p.tallas).forEach(function (t) { if (p.tallas[t] > 0) { sizes[t] = 1; } }); });
    var st = { q: U.qs('q') || '', cat: 'todos', max: 300000, size: '' };
    var input = $('#q'), res = $('#res'), cnt = $('#res-count'), price = $('#f-price'), out = $('#f-price-out');
    input.value = st.q;
    $('#f-cat').innerHTML = [{ id: 'todos', nombre: 'Todas' }].concat(D.categorias).map(function (c) { return '<button type="button" class="chip" data-fcat="' + c.id + '" aria-pressed="false">' + c.nombre + '</button>'; }).join('');
    $('#f-size').innerHTML = Object.keys(sizes).sort().map(function (t) { return '<button type="button" class="chip" data-fsize="' + t + '" aria-pressed="false" style="min-width:52px;justify-content:center">' + t + '</button>'; }).join('');
    function recents() {
      var r = F.recent.all(), box = $('#recent-block');
      box.hidden = !r.length;
      $('#recent').innerHTML = r.map(function (q) { return '<button type="button" class="chip" data-recent="' + esc(q) + '">' + icon('clock', 'i-sm') + esc(q) + '</button>'; }).join('');
    }
    function render() {
      $$('[data-fcat]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.fcat === st.cat)); });
      $$('[data-fsize]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.fsize === st.size)); });
      out.textContent = money(st.max);
      var q = norm(st.q.trim());
      var list = D.productos.filter(function (p) {
        var hay = norm(p.nombre + ' ' + p.marca + ' ' + catName(p.categoria));
        return (!q || q.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; })) && (st.cat === 'todos' || p.categoria === st.cat) && p.precio <= st.max && (!st.size || p.tallas[st.size] > 0);
      });
      cnt.textContent = (st.q.trim() ? 'Resultados para “' + st.q.trim() + '”: ' : 'Todos los modelos: ') + list.length + (list.length === 1 ? ' resultado' : ' resultados');
      res.innerHTML = list.length ? list.map(function (p) {
        return '<article class="row-item"><div class="thumb"><img src="' + p.imgs[0] + '" alt="" loading="lazy" style="object-position:' + p.pos + '"></div>' +
          '<div><p class="name"><a href="producto.html?id=' + p.id + '">' + esc(p.nombre) + '</a></p><p class="meta">' + esc(p.marca) + ' · ' + catName(p.categoria) + '</p>' + stars(p.rating) +
          '<p><span class="price">' + money(p.precio) + '</span>' + (p.precioAntes ? ' <span class="price-old" style="display:inline;margin-left:6px">' + money(p.precioAntes) + '</span>' : '') + '</p></div>' +
          '<button type="button" class="quick-add" style="position:relative;z-index:2;margin:0" data-add="' + p.id + '" aria-label="Añadir al carrito: ' + esc(p.nombre) + '">' + icon('plus') + '</button></article>';
      }).join('') : '<div class="empty"><span class="ico">' + icon('search') + '</span><h3>No encontramos coincidencias</h3><p>Revisa la ortografía, sube el precio máximo o quita algún filtro.</p><button class="btn btn-primary" id="clear2">Limpiar filtros</button></div>';
    }
    function clear() { st.cat = 'todos'; st.max = 300000; st.size = ''; st.q = ''; input.value = ''; price.value = 300000; render(); }
    var timer; input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { st.q = input.value; render(); }, 150); });
    $('#sform').addEventListener('submit', function (e) { e.preventDefault(); st.q = input.value; F.recent.add(st.q); recents(); render(); });
    price.addEventListener('input', function () { st.max = Number(price.value); render(); });
    document.addEventListener('click', function (e) {
      var t;
      if ((t = e.target.closest('[data-fcat]'))) { st.cat = t.dataset.fcat; render(); }
      else if ((t = e.target.closest('[data-fsize]'))) { st.size = st.size === t.dataset.fsize ? '' : t.dataset.fsize; render(); }
      else if ((t = e.target.closest('[data-recent]'))) { st.q = t.dataset.recent; input.value = st.q; render(); }
      else if (e.target.closest('#clear') || e.target.closest('#clear2')) { clear(); }
      else if (e.target.closest('#clear-recent')) { F.recent.clear(); recents(); }
    });
    var det = $('#filters'); if (window.matchMedia('(min-width: 900px)').matches) { det.open = true; }
    recents(); render();
    if (!U.qs('q') && window.matchMedia('(min-width: 900px)').matches) { input.focus(); }
  };

  /* 8 · Detalle de producto --------------------------------------------------- */
  P.producto = function () {
    var p = F.producto(U.qs('id')), root = $('#detail');
    if (!p) { root.innerHTML = '<div class="empty"><span class="ico">' + icon('search') + '</span><h1 style="font-size:22px">No encontramos este modelo</h1><p>Es posible que ya no esté disponible.</p><a class="btn btn-primary" href="catalogo.html">Ir al catálogo</a></div>'; return; }
    document.title = p.nombre + ' · Footsy';
    var chosen = null, qty = 1, b = U.badgeFor(p), fav = F.favs.has(p.id);
    var related = D.productos.filter(function (x) { return x.id !== p.id; }).sort(function (a, c) { return (c.categoria === p.categoria) - (a.categoria === p.categoria); }).slice(0, 4);
    root.innerHTML =
      '<nav class="breadcrumb" aria-label="Ruta"><a href="home.html">Inicio</a> <span aria-hidden="true">/</span> <a href="catalogo.html?cat=' + p.categoria + '">' + catName(p.categoria) + '</a> <span aria-hidden="true">/</span> <span>' + esc(p.nombre) + '</span></nav>' +
      '<div class="detail">' +
        '<div class="gallery"><div class="gallery-main"><img id="main-img" src="' + p.imgs[0] + '" alt="' + esc(p.marca + ' ' + p.nombre) + ', vista 1" style="object-position:' + p.pos + '">' + (b ? '<span class="badge">' + b + '</span>' : '') +
        '<button type="button" class="fav" data-fav="' + p.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de favoritos' : 'Añadir a favoritos') + '">' + icon('heart') + '</button></div>' +
        (p.imgs.length > 1 ? '<div class="thumbs" role="group" aria-label="Vistas del producto">' + p.imgs.map(function (s, k) { return '<button type="button" data-thumb="' + k + '" aria-label="Ver imagen ' + (k + 1) + '" aria-pressed="' + (k === 0) + '"><img src="' + s + '" alt=""></button>'; }).join('') + '</div>' : '') + '</div>' +
        '<div class="detail-info">' +
          '<span class="brand-tag">' + esc(p.marca) + ' · ' + catName(p.categoria) + '</span><h1>' + esc(p.nombre) + '</h1>' +
          '<div class="rate-line">' + stars(p.rating) + '<span class="t-muted">(' + p.resenas + ' reseñas)</span></div>' +
          '<div class="price-line"><span class="price-big">' + money(p.precio) + '</span>' + (p.precioAntes ? '<span class="price-old" style="display:inline">' + money(p.precioAntes) + '</span><span class="badge" style="background:var(--error-text)">-' + F.descuento(p) + '%</span>' : '') + '</div>' +
          '<p class="desc">' + esc(p.descripcion) + '</p>' +
          '<div class="size-head"><h2 id="sz-h" style="font-size:16px">Talla</h2><button type="button" class="link-quiet" id="open-guide">' + icon('ruler', 'i-sm') + ' Guía de tallas</button></div>' +
          '<div class="sizes" role="radiogroup" aria-labelledby="sz-h">' + Object.keys(p.tallas).map(function (t) { return '<button type="button" role="radio" aria-checked="false" class="size-btn" data-size="' + t + '"' + (p.tallas[t] === 0 ? ' disabled aria-label="Talla ' + t + ', agotada"' : '') + '>' + t + '</button>'; }).join('') + '</div>' +
          '<p class="size-note" id="size-note" role="status"></p>' +
          '<ul class="perks-list"><li>' + icon('truck') + '<span>Envío gratis en compras desde ' + money(D.envioGratisDesde) + '</span></li><li>' + icon('refresh') + '<span>Cambios y devoluciones durante 30 días</span></li><li>' + icon('shield') + '<span>Pago seguro y datos protegidos</span></li></ul>' +
          '<div class="buybar"><div class="qty" role="group" aria-label="Cantidad"><button type="button" id="q-dec" aria-label="Disminuir cantidad">' + icon('minus', 'i-sm') + '</button><output id="q-out" aria-live="polite">1</output><button type="button" id="q-inc" aria-label="Aumentar cantidad">' + icon('plus', 'i-sm') + '</button></div>' +
          '<button type="button" class="btn btn-primary" id="buy"><span>Añadir al carrito</span><span class="buy-sep" aria-hidden="true">·</span><span id="buy-total">' + money(p.precio) + '</span></button></div>' +
        '</div></div>' +
      '<section aria-labelledby="rel-h"><div class="section-head"><h2 id="rel-h">También te puede gustar</h2><a class="link-more" href="catalogo.html">Ver catálogo ' + icon('chev', 'i-sm') + '</a></div><div class="products">' + related.map(U.card).join('') + '</div></section>';

    var note = $('#size-note');
    function sync() {
      $('#q-out').textContent = qty; $('#buy-total').textContent = money(p.precio * qty);
      var max = chosen ? p.tallas[chosen] : 10; $('#q-dec').disabled = qty <= 1; $('#q-inc').disabled = qty >= max;
      note.className = 'size-note'; note.textContent = '';
      if (chosen && p.tallas[chosen] <= 3) { note.textContent = 'Quedan solo ' + p.tallas[chosen] + (p.tallas[chosen] === 1 ? ' unidad' : ' unidades') + ' en talla ' + chosen + '.'; note.classList.add('warn'); }
    }
    root.addEventListener('click', function (e) {
      var t;
      if ((t = e.target.closest('[data-size]'))) { chosen = Number(t.dataset.size); qty = Math.min(qty, p.tallas[chosen]); $$('[data-size]', root).forEach(function (x) { x.setAttribute('aria-checked', String(x === t)); }); sync(); }
      else if ((t = e.target.closest('[data-thumb]'))) { $('#main-img').src = p.imgs[Number(t.dataset.thumb)]; $('#main-img').alt = p.marca + ' ' + p.nombre + ', vista ' + (Number(t.dataset.thumb) + 1); $$('[data-thumb]', root).forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); }); }
      else if (e.target.closest('#q-dec')) { qty = Math.max(1, qty - 1); sync(); }
      else if (e.target.closest('#q-inc')) { qty += 1; sync(); }
      else if (e.target.closest('#buy')) {
        if (!chosen) { note.textContent = 'Selecciona una talla para añadir el producto al carrito.'; note.className = 'size-note err'; $('[data-size]:not([disabled])', root).focus(); return; }
        F.cart.add(p.id, chosen, qty); U.toast('Añadido: ' + p.nombre + ' · talla ' + chosen, { text: 'Ver carrito', href: 'carrito.html' });
      }
    });
    var g = $('#dlg-guide'); $('#open-guide').addEventListener('click', function () { openDialog(g); });
    $$('[data-close]', g).forEach(function (x) { x.addEventListener('click', function () { g.close(); }); });
    g.addEventListener('click', function (e) { if (e.target === g) { g.close(); } });
    sync();
  };

  /* 9 · Favoritos ------------------------------------------------------------- */
  P.favoritos = function () {
    var box = $('#fav-list'), cnt = $('#fav-count');
    function render() {
      var list = F.favs.all().map(F.producto).filter(Boolean);
      cnt.textContent = list.length ? list.length + (list.length === 1 ? ' modelo guardado' : ' modelos guardados') : '';
      box.innerHTML = list.length ? '<div class="products">' + list.map(U.card).join('') + '</div>' :
        '<div class="empty"><span class="ico">' + icon('heart') + '</span><h2 style="font-size:20px">Aún no tienes favoritos</h2><p>Toca el corazón de un producto para guardarlo y encontrarlo fácilmente después.</p><a class="btn btn-primary" href="catalogo.html">Explorar catálogo</a></div>';
    }
    document.addEventListener('footsy:change', function (e) { if (e.detail === 'favs') { render(); } });
    render();
  };

  /* 10 · Carrito --------------------------------------------------------------- */
  P.carrito = function () {
    var box = $('#cart');
    function render() {
      var items = F.cart.items();
      if (!items.length) {
        box.innerHTML = '<div class="empty"><span class="ico">' + icon('bag') + '</span><h2 style="font-size:20px">Tu carrito está vacío</h2><p>Añade tus zapatillas favoritas y aparecerán aquí.</p><a class="btn btn-primary" href="catalogo.html">Ir al catálogo</a></div>'; return;
      }
      var t = F.cart.totals(), cup = F.cart.cupon(), falta = D.envioGratisDesde - (t.subtotal - t.descuento);
      box.innerHTML = '<div class="cart-layout"><section aria-label="Productos en tu carrito"><ul class="stack">' + items.map(function (it) {
        var p = F.producto(it.id);
        return '<li class="row-item cart-row"><div class="thumb"><img src="' + p.imgs[0] + '" alt="" style="object-position:' + p.pos + '"></div><div class="grow"><p class="name"><a href="producto.html?id=' + p.id + '">' + esc(p.nombre) + '</a></p><p class="meta">Talla ' + it.talla + ' · ' + esc(p.marca) + '</p>' +
          '<p class="price">' + money(p.precio * it.qty) + '</p></div>' +
          '<div class="cart-actions"><button type="button" class="icon-btn" data-remove="' + p.id + ':' + it.talla + '" aria-label="Eliminar ' + esc(p.nombre) + ' talla ' + it.talla + '" style="position:relative;z-index:2">' + icon('trash') + '</button>' +
          '<div class="qty" role="group" aria-label="Cantidad de ' + esc(p.nombre) + '" style="position:relative;z-index:2"><button type="button" data-dec="' + p.id + ':' + it.talla + '" aria-label="Disminuir cantidad"' + (it.qty <= 1 ? ' disabled' : '') + '>' + icon('minus', 'i-sm') + '</button><output>' + it.qty + '</output><button type="button" data-inc="' + p.id + ':' + it.talla + '" aria-label="Aumentar cantidad"' + (it.qty >= p.tallas[it.talla] ? ' disabled' : '') + '>' + icon('plus', 'i-sm') + '</button></div></div></li>';
      }).join('') + '</ul></section>' +
      '<aside class="summary card" aria-label="Resumen del pedido"><h2 class="card-title" style="font-size:18px">Resumen</h2>' +
        '<form id="coupon" class="coupon" novalidate><div class="field"><label for="cup">Código de descuento</label><div class="coupon-row"><input class="input" id="cup" autocomplete="off" placeholder="Ej: FOOTSY10" value="' + esc(cup || '') + '"><button class="btn btn-secondary" type="submit">Aplicar</button></div><p id="cup-msg" class="cup-msg" role="status">' + (cup ? 'Código aplicado: ' + D.cupones[cup].texto + '.' : '') + '</p></div></form>' +
        '<dl class="totals"><div><dt>Subtotal</dt><dd>' + money(t.subtotal) + '</dd></div>' + (t.descuento ? '<div class="ok"><dt>Descuento</dt><dd>-' + money(t.descuento) + '</dd></div>' : '') + '<div><dt>Envío</dt><dd>' + (t.envio ? money(t.envio) : 'Gratis') + '</dd></div><div class="total"><dt>Total</dt><dd>' + money(t.total) + '</dd></div></dl>' +
        (falta > 0 ? '<p class="alert alert-info" style="font-size:13px">' + icon('truck', 'i-sm') + '<span>Te faltan <strong>' + money(falta) + '</strong> para tener envío gratis.</span></p>' : '<p class="alert alert-success" style="font-size:13px">' + icon('check', 'i-sm') + '<span>¡Tu pedido tiene envío gratis!</span></p>') +
        '<a class="btn btn-primary btn-block" href="checkout.html">Ir a pagar</a><a class="btn btn-ghost btn-block" href="catalogo.html">Seguir comprando</a></aside></div>';
    }
    function key(v) { var a = v.split(':'); return [Number(a[0]), Number(a[1])]; }
    box.addEventListener('click', function (e) {
      var t, k, it;
      if ((t = e.target.closest('[data-inc]'))) { k = key(t.dataset.inc); it = F.cart.items().filter(function (i) { return i.id === k[0] && i.talla === k[1]; })[0]; F.cart.setQty(k[0], k[1], it.qty + 1); render(); $('[data-inc="' + t.dataset.inc + '"]') && $('[data-inc="' + t.dataset.inc + '"]').focus(); }
      else if ((t = e.target.closest('[data-dec]'))) { k = key(t.dataset.dec); it = F.cart.items().filter(function (i) { return i.id === k[0] && i.talla === k[1]; })[0]; F.cart.setQty(k[0], k[1], it.qty - 1); render(); $('[data-dec="' + t.dataset.dec + '"]') && $('[data-dec="' + t.dataset.dec + '"]').focus(); }
      else if ((t = e.target.closest('[data-remove]'))) {
        k = key(t.dataset.remove); it = F.cart.items().filter(function (i) { return i.id === k[0] && i.talla === k[1]; })[0];
        F.cart.remove(k[0], k[1]); render();
        U.toast('Producto eliminado del carrito', { text: 'Deshacer', onClick: function () { F.cart.add(it.id, it.talla, it.qty); render(); } });
      }
    });
    box.addEventListener('submit', function (e) {
      if (e.target.id !== 'coupon') { return; }
      e.preventDefault(); var v = $('#cup').value, r = F.cart.setCupon(v);
      if (!v.trim()) { render(); return; }
      if (r.ok) { render(); } else { $('#cup').setAttribute('aria-invalid', 'true'); $('#cup-msg').textContent = 'Ese código no es válido. Prueba con FOOTSY10.'; $('#cup-msg').className = 'cup-msg err'; }
    });
    render();
  };

  /* 11 · Checkout ------------------------------------------------------------- */
  P.checkout = function () {
    var box = $('#checkout');
    if (!F.cart.items().length) { box.innerHTML = '<div class="empty"><span class="ico">' + icon('bag') + '</span><h2 style="font-size:20px">No hay productos para pagar</h2><p>Primero añade algo a tu carrito.</p><a class="btn btn-primary" href="catalogo.html">Ir al catálogo</a></div>'; return; }
    var t = F.cart.totals(), u = F.session.get();
    var pagos = [
      { id: 'tarjeta', t: 'Tarjeta débito o crédito', d: 'Visa, Mastercard y otras', i: 'card' },
      { id: 'pse', t: 'PSE · Débito bancario', d: 'Pago desde tu cuenta bancaria', i: 'bank' },
      { id: 'efectivo', t: 'Pago contraentrega', d: 'Paga en efectivo al recibir', i: 'cash' }
    ];
    var franjas = [{ id: 'manana', t: 'Mañana', d: '8:00 a.m. – 12:00 m.' }, { id: 'tarde', t: 'Tarde', d: '12:00 m. – 6:00 p.m.' }];
    function radio(name, o, checked, icn) {
      return '<label class="option"><input type="radio" name="' + name + '" value="' + o.id + '"' + (checked ? ' checked' : '') + '><span class="option-body">' + (icn ? '<span class="ico">' + icon(icn) + '</span>' : '') + '<span><strong>' + esc(o.t || o.alias) + '</strong><small>' + esc(o.d || (o.linea + ' · ' + o.ciudad)) + '</small></span></span></label>';
    }
    box.innerHTML = '<ol class="steps" aria-label="Progreso de compra"><li class="done"><span>' + icon('check', 'i-sm') + '</span>Carrito</li><li class="now" aria-current="step"><span>2</span>Entrega y pago</li><li><span>3</span>Confirmación</li></ol>' +
      '<form id="form-checkout" class="checkout-layout" novalidate><div class="stack-lg">' +
      '<section class="card" aria-labelledby="c1"><h2 class="card-title" id="c1" style="font-size:18px">Dirección de entrega</h2><div class="options" role="radiogroup">' + D.direcciones.map(function (d, k) { return radio('dir', d, k === 0, 'pin'); }).join('') +
        '<label class="option"><input type="radio" name="dir" value="nueva"><span class="option-body"><span class="ico">' + icon('plus') + '</span><span><strong>Usar otra dirección</strong><small>Escribe una nueva dirección de entrega</small></span></span></label></div>' +
        '<div id="new-dir" class="form-grid" hidden style="margin-top:16px"><div class="field"><label for="nd-linea">Dirección</label><input class="input" id="nd-linea" autocomplete="street-address" placeholder="Calle 45 #12-30, Apto 402"><p class="field-error" id="e-nd-linea">Escribe la dirección completa.</p></div><div class="field"><label for="nd-ciudad">Ciudad</label><input class="input" id="nd-ciudad" autocomplete="address-level2" placeholder="Bogotá"><p class="field-error" id="e-nd-ciudad">Indica la ciudad.</p></div></div></section>' +
      '<section class="card" aria-labelledby="c2"><h2 class="card-title" id="c2" style="font-size:18px">Método de pago</h2><div class="options" role="radiogroup">' + pagos.map(function (o, k) { return radio('pago', o, k === 0, o.i); }).join('') + '</div>' +
        '<div id="card-fields" class="form-grid" style="margin-top:16px"><p class="alert alert-warning" style="font-size:13px">' + icon('info', 'i-sm') + '<span>Prototipo de demostración: no ingreses datos reales de tu tarjeta. Esta información no se guarda ni se envía.</span></p>' +
        '<div class="field"><label for="c-nombre">Nombre en la tarjeta</label><input class="input" id="c-nombre" autocomplete="cc-name" placeholder="Como aparece en la tarjeta"><p class="field-error" id="e-c-nombre">Escribe el nombre del titular.</p></div>' +
        '<div class="field"><label for="c-num">Número de tarjeta</label><input class="input" id="c-num" inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000" maxlength="19"><p class="field-error" id="e-c-num">Ingresa los 16 dígitos de la tarjeta.</p></div>' +
        '<div class="form-row"><div class="field"><label for="c-exp">Vence (MM/AA)</label><input class="input" id="c-exp" inputmode="numeric" autocomplete="off" placeholder="MM/AA" maxlength="5"><p class="field-error" id="e-c-exp">Usa el formato MM/AA y una fecha vigente.</p></div><div class="field"><label for="c-cvv">CVV</label><input class="input" id="c-cvv" inputmode="numeric" autocomplete="off" placeholder="123" maxlength="4"><p class="field-error" id="e-c-cvv">Ingresa 3 o 4 dígitos.</p></div></div></div></section>' +
      '<section class="card" aria-labelledby="c3"><h2 class="card-title" id="c3" style="font-size:18px">Horario de entrega</h2><div class="options two" role="radiogroup">' + franjas.map(function (o, k) { return radio('franja', o, k === 0, 'clock'); }).join('') + '</div></section></div>' +
      '<aside class="summary card" aria-label="Resumen del pedido"><h2 class="card-title" style="font-size:18px">Tu pedido</h2><ul class="mini-list">' + F.cart.items().map(function (it) { var p = F.producto(it.id); return '<li><img src="' + p.imgs[0] + '" alt="" style="object-position:' + p.pos + '"><span><strong>' + esc(p.nombre) + '</strong><small>Talla ' + it.talla + ' · Cant. ' + it.qty + '</small></span><b>' + money(p.precio * it.qty) + '</b></li>'; }).join('') + '</ul>' +
        '<dl class="totals"><div><dt>Subtotal</dt><dd>' + money(t.subtotal) + '</dd></div>' + (t.descuento ? '<div class="ok"><dt>Descuento</dt><dd>-' + money(t.descuento) + '</dd></div>' : '') + '<div><dt>Envío</dt><dd>' + (t.envio ? money(t.envio) : 'Gratis') + '</dd></div><div class="total"><dt>Total</dt><dd>' + money(t.total) + '</dd></div></dl>' +
        '<p class="t-small t-muted">Pedido a nombre de <strong>' + esc(u.nombre) + '</strong></p><button class="btn btn-primary btn-block" type="submit">Confirmar pedido</button><a class="btn btn-ghost btn-block" href="carrito.html">Volver al carrito</a></aside></form>';

    var form = $('#form-checkout');
    function sync() {
      var dir = form.elements.dir.value, pago = form.elements.pago.value;
      $('#new-dir').hidden = dir !== 'nueva'; $('#card-fields').hidden = pago !== 'tarjeta';
      $$('.option', form).forEach(function (o) { o.classList.toggle('on', o.querySelector('input').checked); });
    }
    form.addEventListener('change', sync); sync();
    $('#c-num').addEventListener('input', function (e) { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); });
    $('#c-exp').addEventListener('input', function (e) { var v = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v; });
    $('#c-cvv').addEventListener('input', function (e) { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
    function chk(id, ok) {
      var el = $('#' + id), f = el.closest('.field'), er = f.querySelector('.field-error');
      f.classList.toggle('has-error', !ok);
      if (ok) { el.removeAttribute('aria-invalid'); } else { el.setAttribute('aria-invalid', 'true'); if (er) { el.setAttribute('aria-describedby', er.id); } }
      return ok;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var dir = form.elements.dir.value, pago = form.elements.pago.value, bad = [];
      if (dir === 'nueva') { if (!chk('nd-linea', $('#nd-linea').value.trim().length >= 6)) { bad.push('nd-linea'); } if (!chk('nd-ciudad', $('#nd-ciudad').value.trim().length >= 3)) { bad.push('nd-ciudad'); } }
      if (pago === 'tarjeta') {
        var exp = $('#c-exp').value.match(/^(\d{2})\/(\d{2})$/), now = new Date(), vig = false;
        if (exp) { var mm = Number(exp[1]), yy = 2000 + Number(exp[2]); vig = mm >= 1 && mm <= 12 && (yy > now.getFullYear() || (yy === now.getFullYear() && mm >= now.getMonth() + 1)); }
        if (!chk('c-nombre', $('#c-nombre').value.trim().length >= 3)) { bad.push('c-nombre'); }
        if (!chk('c-num', $('#c-num').value.replace(/\s/g, '').length === 16)) { bad.push('c-num'); }
        if (!chk('c-exp', vig)) { bad.push('c-exp'); }
        if (!chk('c-cvv', /^\d{3,4}$/.test($('#c-cvv').value))) { bad.push('c-cvv'); }
      }
      if (bad.length) { $('#' + bad[0]).focus(); return; }
      var dObj = D.direcciones.filter(function (d) { return d.id === dir; })[0];
      var label = dir === 'nueva' ? $('#nd-linea').value.trim() + ', ' + $('#nd-ciudad').value.trim() : dObj.alias + ' · ' + dObj.linea + ', ' + dObj.ciudad.split(',')[0];
      var o = F.orders.create({ direccion: label, pago: pago, franja: form.elements.franja.value });
      F.cart.clear();
      var dlg = $('#dlg-ok'); $('#ok-id').textContent = '#' + o.id; $('#ok-total').textContent = money(o.total);
      openDialog(dlg); dlg.addEventListener('cancel', function (ev) { ev.preventDefault(); });
    });
  };

  /* 12 · Perfil --------------------------------------------------------------- */
  P.perfil = function () {
    var u = F.session.get();
    $('#p-avatar').textContent = U.initials(u.nombre);
    $('#p-name').textContent = u.nombre; $('#p-mail').textContent = u.email;
    $('#st-orders').textContent = F.orders.all().length; $('#st-favs').textContent = F.favs.all().length; $('#st-notif').textContent = F.notifs.unread();
    $('#menu-notif-badge').textContent = F.notifs.unread() || '';
    var f = $('#form-datos'), edit = $('#btn-edit'), actions = $('#edit-actions');
    var fld = { nombre: $('#d-nombre'), email: $('#d-email'), telefono: $('#d-tel'), nacimiento: $('#d-nac') };
    function fill() { fld.nombre.value = u.nombre; fld.email.value = u.email; fld.telefono.value = u.telefono || ''; fld.nacimiento.value = u.nacimiento || ''; }
    function lock(on) { Object.keys(fld).forEach(function (k) { fld[k].readOnly = on || k === 'email'; }); actions.hidden = on; edit.hidden = !on; $$('.field', f).forEach(function (x) { x.classList.remove('has-error'); }); Object.keys(fld).forEach(function (k) { fld[k].removeAttribute('aria-invalid'); }); f.classList.toggle('editing', !on); }
    fill(); lock(true);
    edit.addEventListener('click', function () { lock(false); fld.nombre.focus(); });
    $('#btn-cancel').addEventListener('click', function () { fill(); lock(true); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var a = fld.nombre.value.trim().length >= 3, b = !fld.telefono.value.trim() || /^3\d{9}$/.test(fld.telefono.value.replace(/[\s-]/g, ''));
      U.setError(fld.nombre, a ? '' : 'Escribe tu nombre completo.'); U.setError(fld.telefono, b ? '' : 'Ingresa un celular de 10 dígitos que empiece por 3.');
      if (!a || !b) { (a ? fld.telefono : fld.nombre).focus(); return; }
      u = F.session.update({ nombre: fld.nombre.value.trim(), telefono: fld.telefono.value.trim(), nacimiento: fld.nacimiento.value });
      $('#p-name').textContent = u.nombre; $('#p-avatar').textContent = U.initials(u.nombre); lock(true);
      U.toast('Tus datos se guardaron correctamente.');
    });
    var dlg = $('#dlg-logout');
    $('#btn-logout').addEventListener('click', function () { openDialog(dlg); });
    $$('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
    $('#confirm-logout').addEventListener('click', function () { F.session.logout(); location.href = 'login.html'; });
    $$('[data-soon]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); U.toast('Esta sección estará disponible en una próxima versión.', null, { noIcon: true }); }); });
  };

  /* 13 · Mis pedidos ----------------------------------------------------------- */
  var ESTADO = { preparando: 'Preparando', camino: 'En camino', entregado: 'Entregado', cancelado: 'Cancelado' };
  var PASOS = ['Pedido confirmado', 'Preparando', 'En camino', 'Entregado'];
  P.pedidos = function () {
    var filtro = 'todos', box = $('#orders'), tabs = $('#o-tabs');
    var defs = [['todos', 'Todos'], ['camino', 'En camino'], ['entregado', 'Entregados'], ['cancelado', 'Cancelados']];
    function render() {
      var all = F.orders.all();
      tabs.innerHTML = defs.map(function (d) { var n = d[0] === 'todos' ? all.length : all.filter(function (o) { return o.estado === d[0] || (d[0] === 'camino' && o.estado === 'preparando'); }).length; return '<button type="button" class="chip" data-f="' + d[0] + '" aria-pressed="' + (filtro === d[0]) + '">' + d[1] + ' <span class="t-small" style="opacity:.8">' + n + '</span></button>'; }).join('');
      var list = all.filter(function (o) { return filtro === 'todos' || o.estado === filtro || (filtro === 'camino' && o.estado === 'preparando'); });
      box.innerHTML = list.length ? list.map(function (o) {
        var cant = o.items.reduce(function (a, i) { return a + i.qty; }, 0);
        var track = (o.estado === 'camino' || o.estado === 'preparando' || o.estado === 'entregado') ? '<ol class="track" aria-label="Seguimiento del pedido">' + PASOS.map(function (s, k) { return '<li class="' + (k < o.paso ? 'done' : k === o.paso ? 'now' : '') + '"' + (k === o.paso ? ' aria-current="step"' : '') + '><span>' + (k < o.paso ? icon('check', 'i-sm') : (k + 1)) + '</span>' + s + '</li>'; }).join('') + '</ol>' : '<p class="alert alert-error" style="font-size:13px">' + icon('info', 'i-sm') + '<span>Este pedido fue cancelado. Si ya se había cobrado, el reembolso llega en 3 a 5 días hábiles.</span></p>';
        return '<details class="order card"><summary><span class="o-ico">' + icon(o.estado === 'cancelado' ? 'close' : o.estado === 'entregado' ? 'check' : 'truck') + '</span><span class="o-main"><strong>Pedido #' + o.id + '</strong><small>' + cant + (cant === 1 ? ' producto' : ' productos') + ' · ' + F.fechaLarga(o.fecha) + '</small></span><span class="status status-' + o.estado + '">' + ESTADO[o.estado] + '</span><span class="o-chev">' + icon('chev', 'i-sm') + '</span></summary>' +
          '<div class="o-body">' + track + '<ul class="mini-list">' + o.items.map(function (i) { var p = F.producto(i.id); return '<li><img src="' + p.imgs[0] + '" alt="" style="object-position:' + p.pos + '"><span><strong>' + esc(p.nombre) + '</strong><small>Talla ' + i.talla + ' · Cant. ' + i.qty + '</small></span><b>' + money(p.precio * i.qty) + '</b></li>'; }).join('') + '</ul>' +
          '<dl class="o-meta"><div><dt>Entrega en</dt><dd>' + esc(o.direccion) + '</dd></div><div><dt>Total</dt><dd><strong>' + money(o.total) + '</strong></dd></div></dl><a class="btn btn-secondary btn-sm" href="producto.html?id=' + o.items[0].id + '">Volver a comprar</a></div></details>';
      }).join('') : '<div class="empty"><span class="ico">' + icon('package') + '</span><h2 style="font-size:20px">No hay pedidos en esta categoría</h2><p>Cuando hagas una compra, podrás seguirla desde aquí.</p><a class="btn btn-primary" href="catalogo.html">Ir al catálogo</a></div>';
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { filtro = b.dataset.f; render(); var nb = $('[data-f="' + filtro + '"]'); if (nb) { nb.focus(); } } });
    render();
    if (U.qs('nuevo')) { var d = $('.order'); if (d) { d.open = true; } }
  };

  /* 14 · Notificaciones ------------------------------------------------------- */
  P.notificaciones = function () {
    var box = $('#notifs'), mark = $('#mark-all');
    var ICO = { pedido: 'package', promo: 'percent', nuevo: 'tag' };
    function render() {
      var l = F.notifs.all(); mark.disabled = !F.notifs.unread();
      if (!l.length) { box.innerHTML = '<div class="empty"><span class="ico">' + icon('bell') + '</span><h2 style="font-size:20px">Estás al día</h2><p>No tienes notificaciones por ahora.</p></div>'; return; }
      var groups = []; l.forEach(function (n) { var g = groups.filter(function (x) { return x.n === n.grupo; })[0]; if (!g) { g = { n: n.grupo, l: [] }; groups.push(g); } g.l.push(n); });
      box.innerHTML = groups.map(function (g) {
        return '<section aria-label="' + g.n + '"><h2 class="grp">' + g.n + '</h2><ul class="stack">' + g.l.map(function (n) {
          return '<li><button type="button" class="notif' + (n.leida ? '' : ' unread') + '" data-n="' + n.id + '"><span class="n-ico n-' + n.tipo + '">' + icon(ICO[n.tipo] || 'bell') + '</span><span class="n-body"><strong>' + esc(n.titulo) + '</strong><span>' + esc(n.texto) + '</span><small>' + esc(n.cuando) + (n.leida ? '' : ' · <b>Nueva</b>') + '</small></span></button></li>';
        }).join('') + '</ul></section>';
      }).join('');
    }
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (b) { F.notifs.read(b.dataset.n); render(); } });
    mark.addEventListener('click', function () { F.notifs.readAll(); render(); U.toast('Marcaste todas como leídas.'); });
    render();
  };

  /* Guía de estilos: tarjeta de ejemplo */
  P.guia = function () { var c = $('#demo-card'); if (c) { c.innerHTML = U.card(D.productos[0]); } };

  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body.dataset.page, cfg = U.PAGES[page];
    if (cfg && cfg.auth && !F.session.get()) { return; }
    if (P[page]) { P[page](); }
  });
})();
