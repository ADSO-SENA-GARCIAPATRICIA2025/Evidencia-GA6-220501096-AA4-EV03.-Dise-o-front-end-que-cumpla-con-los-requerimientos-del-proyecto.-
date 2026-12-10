/* ==========================================================================
   FOOTSY · Estado de la aplicación (carrito, favoritos, sesión, pedidos)
   Se guarda en localStorage; si el navegador lo bloquea, se usa memoria.
   ========================================================================== */
(function () {
  'use strict';
  var D = window.FootsyData;
  var mem = {};

  function rawGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return mem[k] == null ? null : mem[k]; } }
  function rawSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { mem[k] = v; } }
  function rawDel(k) { try { window.localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  function read(k, def) { try { var v = rawGet('footsy.' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } }
  function write(k, v) { rawSet('footsy.' + k, JSON.stringify(v)); document.dispatchEvent(new CustomEvent('footsy:change', { detail: k })); }

  function money(n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function producto(id) { id = Number(id); return D.productos.filter(function (p) { return p.id === id; })[0] || null; }
  function descuento(p) { return p.precioAntes ? Math.round((1 - p.precio / p.precioAntes) * 100) : 0; }
  function stockTotal(p) { return Object.keys(p.tallas).reduce(function (a, t) { return a + p.tallas[t]; }, 0); }
  function fechaLarga(iso) {
    var m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    var p = iso.split('-'); return Number(p[2]) + ' ' + m[Number(p[1]) - 1] + ' ' + p[0];
  }

  /* Sesión -------------------------------------------------------------- */
  var session = {
    get: function () { return read('user', null); },
    login: function (u) { write('user', u); },
    logout: function () { rawDel('footsy.user'); write('user', null); },
    update: function (patch) { var u = Object.assign({}, session.get(), patch); write('user', u); profiles.set(u.email, u); return u; }
  };
  /* Perfiles guardados por correo (sin contraseñas: el prototipo no tiene servidor) */
  var profiles = {
    get: function (email) { return read('profiles', {})[String(email).toLowerCase()] || null; },
    set: function (email, data) { var p = read('profiles', {}); p[String(email).toLowerCase()] = data; write('profiles', p); }
  };

  /* Carrito ------------------------------------------------------------- */
  var cart = {
    items: function () { return read('cart', []); },
    count: function () { return cart.items().reduce(function (a, i) { return a + i.qty; }, 0); },
    add: function (id, talla, qty) {
      var items = cart.items(); qty = qty || 1;
      var it = items.filter(function (i) { return i.id === id && i.talla === talla; })[0];
      var max = producto(id).tallas[talla] || 0;
      if (it) { it.qty = Math.min(max, it.qty + qty); } else { items.push({ id: id, talla: talla, qty: Math.min(max, qty) }); }
      write('cart', items);
    },
    setQty: function (id, talla, qty) {
      var items = cart.items();
      items.forEach(function (i) { if (i.id === id && i.talla === talla) { i.qty = Math.max(1, Math.min(producto(id).tallas[talla] || 1, qty)); } });
      write('cart', items);
    },
    remove: function (id, talla) { write('cart', cart.items().filter(function (i) { return !(i.id === id && i.talla === talla); })); },
    clear: function () { write('cart', []); write('cupon', null); },
    cupon: function () { return read('cupon', null); },
    setCupon: function (code) {
      code = String(code || '').trim().toUpperCase();
      if (!code) { write('cupon', null); return { ok: false }; }
      if (D.cupones[code]) { write('cupon', code); return { ok: true, texto: D.cupones[code].texto }; }
      return { ok: false };
    },
    totals: function () {
      var items = cart.items();
      var subtotal = items.reduce(function (a, i) { return a + producto(i.id).precio * i.qty; }, 0);
      var c = cart.cupon() && D.cupones[cart.cupon()];
      var desc = c ? Math.round(subtotal * c.valor / 100) : 0;
      var envio = items.length === 0 ? 0 : (subtotal - desc >= D.envioGratisDesde ? 0 : D.costoEnvio);
      return { subtotal: subtotal, descuento: desc, envio: envio, total: subtotal - desc + envio };
    }
  };

  /* Favoritos ----------------------------------------------------------- */
  var favs = {
    all: function () { return read('favs', []); },
    has: function (id) { return favs.all().indexOf(id) > -1; },
    toggle: function (id) {
      var f = favs.all(), i = f.indexOf(id);
      if (i > -1) { f.splice(i, 1); } else { f.push(id); }
      write('favs', f); return i === -1;
    }
  };

  /* Pedidos ------------------------------------------------------------- */
  var orders = {
    all: function () {
      var mine = read('orders', []);
      return mine.concat(D.pedidosSemilla).sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0; });
    },
    create: function (data) {
      var all = read('orders', []);
      var n = 85 + all.length;
      var hoy = new Date(), iso = hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(hoy.getDate()).padStart(2, '0');
      var o = { id: 'F0' + n, fecha: iso, estado: 'preparando', items: cart.items(), total: cart.totals().total, direccion: data.direccion, pago: data.pago, franja: data.franja, paso: 1 };
      all.push(o); write('orders', all);
      notifs.push({ id: 'n' + Date.now(), tipo: 'pedido', titulo: 'Recibimos tu pedido #' + o.id, texto: 'Estamos preparando tu pedido. Te avisaremos cuando salga a reparto.', cuando: 'Ahora', grupo: 'Hoy', leida: false });
      return o;
    }
  };

  /* Notificaciones ------------------------------------------------------ */
  var notifs = {
    all: function () { return read('notifs', D.notifSemilla); },
    unread: function () { return notifs.all().filter(function (n) { return !n.leida; }).length; },
    push: function (n) { var l = notifs.all(); l.unshift(n); write('notifs', l); },
    read: function (id) { write('notifs', notifs.all().map(function (n) { if (n.id === id) { n.leida = true; } return n; })); },
    readAll: function () { write('notifs', notifs.all().map(function (n) { n.leida = true; return n; })); }
  };

  var flags = {
    get: function (k) { return read('flag.' + k, false); },
    set: function (k, v) { write('flag.' + k, v); }
  };
  var recent = {
    all: function () { return read('recent', []); },
    add: function (q) { q = q.trim(); if (!q) { return; } var r = recent.all().filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); }); r.unshift(q); write('recent', r.slice(0, 5)); },
    clear: function () { write('recent', []); }
  };

  window.Footsy = { D: D, profiles: profiles, session: session, cart: cart, favs: favs, orders: orders, notifs: notifs, flags: flags, recent: recent, money: money, esc: esc, producto: producto, descuento: descuento, stockTotal: stockTotal, fechaLarga: fechaLarga };
})();
