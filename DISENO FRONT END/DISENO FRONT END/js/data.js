/* ==========================================================================
   FOOTSY · Datos de ejemplo del prototipo (catálogo, direcciones, pedidos)
   Las fotografías provienen del proyecto Footsy (carpeta public/images).
   ========================================================================== */
window.FootsyData = {
  categorias: [
    { id: 'running',  nombre: 'Running',  icono: 'bolt' },
    { id: 'casual',   nombre: 'Casual',   icono: 'tag' },
    { id: 'training', nombre: 'Training', icono: 'dumbbell' },
    { id: 'urbano',   nombre: 'Urbano',   icono: 'city' }
  ],

  /* tallas: { talla: unidades disponibles } */
  productos: [
    {
      id: 1, nombre: 'Free RN Flyknit', marca: 'Nike', categoria: 'running',
      precio: 129900, precioAntes: 169900, nuevo: false, rating: 4.7, resenas: 312, destacado: true,
      imgs: ['img/productos/free-rn-flyknit.jpg'], pos: '50% 50%',
      tallas: { 38: 4, 39: 6, 40: 3, 41: 0, 42: 5, 43: 2 },
      descripcion: 'Zapatilla de running ligera con parte superior Flyknit que se adapta al pie como una media. Suela flexible para una pisada natural en entrenamientos diarios y salidas largas.'
    },
    {
      id: 2, nombre: 'Air Force 1 Shadow Pastel', marca: 'Nike', categoria: 'casual',
      precio: 189900, precioAntes: null, nuevo: true, rating: 4.8, resenas: 128, destacado: true,
      imgs: ['img/productos/air-force-shadow.jpg'], pos: '50% 38%',
      tallas: { 36: 3, 37: 5, 38: 6, 39: 2, 40: 0, 41: 4 },
      descripcion: 'Silueta superpuesta en tonos pastel que combina el aire clásico de las canchas con un acabado fresco. Ideal para completar looks casuales todos los días.'
    },
    {
      id: 3, nombre: 'SuperRep Go Volt', marca: 'Nike', categoria: 'training',
      precio: 159900, precioAntes: 199900, nuevo: false, rating: 4.5, resenas: 87, destacado: true,
      imgs: ['img/productos/superrep-go.jpg'], pos: '50% 50%',
      tallas: { 38: 2, 39: 5, 40: 7, 41: 4, 42: 3, 43: 0, 44: 2 },
      descripcion: 'Diseñada para clases de alta intensidad: base estable para saltos, estabilidad lateral y una mediasuela firme que responde en cada repetición.'
    },
    {
      id: 4, nombre: 'Air Force 1 Carhartt', marca: 'Nike', categoria: 'urbano',
      precio: 219900, precioAntes: null, nuevo: true, rating: 4.9, resenas: 56, destacado: false,
      imgs: ['img/productos/air-force-carhartt.jpg'], pos: '50% 50%',
      tallas: { 39: 3, 40: 4, 41: 5, 42: 2, 43: 1 },
      descripcion: 'Edición urbana en lona resistente color trigo con detalles en cuero. Un clásico reinterpretado con inspiración de ropa de trabajo.'
    },
    {
      id: 5, nombre: 'Air Max Plus Black', marca: 'Nike', categoria: 'urbano',
      precio: 249900, precioAntes: 289900, nuevo: false, rating: 4.8, resenas: 241, destacado: true,
      imgs: ['img/productos/air-max-plus-1.jpg', 'img/productos/air-max-plus-2.jpg', 'img/productos/air-max-plus-3.jpg'], pos: '50% 50%',
      tallas: { 38: 3, 39: 4, 40: 6, 41: 5, 42: 4, 43: 3, 44: 1 },
      descripcion: 'Acabado negro brillante con unidades de aire visibles y líneas onduladas características. Comodidad de amortiguación durante todo el día con presencia de calle.'
    }
  ],

  direcciones: [
    { id: 'casa',    alias: 'Casa',    linea: 'Cra 15 #82-34, Apto 301', ciudad: 'Bogotá, Cundinamarca', tel: '300 123 4567' },
    { id: 'oficina', alias: 'Oficina', linea: 'Calle 100 #19-61, Of. 502', ciudad: 'Bogotá, Cundinamarca', tel: '300 123 4567' }
  ],

  usuarioDemo: { nombre: 'Marina Martínez', email: 'marina.martinez@correo.com', telefono: '300 123 4567', nacimiento: '1995-04-12' },

  /* Pedidos de muestra (coinciden con la pantalla “Mis pedidos” del prototipo EV02) */
  pedidosSemilla: [
    { id: 'F082', fecha: '2026-12-07', estado: 'camino',    items: [{ id: 1, talla: 40, qty: 1 }], total: 129900, direccion: 'Casa · Cra 15 #82-34, Bogotá', paso: 2 },
    { id: 'F083', fecha: '2026-11-28', estado: 'entregado', items: [{ id: 2, talla: 38, qty: 1 }, { id: 4, talla: 41, qty: 1 }], total: 409800, direccion: 'Oficina · Calle 100 #19-61, Bogotá', paso: 3 },
    { id: 'F084', fecha: '2026-11-15', estado: 'cancelado', items: [{ id: 3, talla: 40, qty: 1 }, { id: 5, talla: 42, qty: 1 }, { id: 1, talla: 39, qty: 1 }], total: 539700, direccion: 'Casa · Cra 15 #82-34, Bogotá', paso: 0 }
  ],

  notifSemilla: [
    { id: 'n1', tipo: 'pedido', titulo: 'Tu pedido #F082 va en camino', texto: 'Llegará entre mañana y el jueves. Puedes seguirlo en Mis pedidos.', cuando: 'Hoy · 9:12', grupo: 'Hoy', leida: false },
    { id: 'n2', tipo: 'promo',  titulo: '20% de descuento en Training', texto: 'Solo esta semana en modelos seleccionados. Usa el código FOOTSY10 para un 10% extra.', cuando: 'Hoy · 8:00', grupo: 'Hoy', leida: false },
    { id: 'n3', tipo: 'nuevo',  titulo: 'Nuevo: Air Force 1 Carhartt', texto: 'Ya está disponible en tallas 39 a 43.', cuando: 'Ayer · 17:30', grupo: 'Ayer', leida: false },
    { id: 'n4', tipo: 'pedido', titulo: 'Pedido #F083 entregado', texto: 'Esperamos que disfrutes tus zapatillas. ¡Cuéntanos qué tal fue!', cuando: '28 nov · 15:04', grupo: 'Anteriores', leida: true },
    { id: 'n5', tipo: 'pedido', titulo: 'Pedido #F084 cancelado', texto: 'Cancelaste este pedido. El reembolso se verá reflejado en 3 a 5 días hábiles.', cuando: '15 nov · 10:20', grupo: 'Anteriores', leida: true }
  ],

  cupones: { FOOTSY10: { tipo: 'pct', valor: 10, texto: '10% de descuento' } },
  envioGratisDesde: 200000,
  costoEnvio: 12000
};
