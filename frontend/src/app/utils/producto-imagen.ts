
export function obtenerImagenProducto(producto: { nombre?: string; imagen?: string }): string {
  const nombre = (producto.nombre || '').toLowerCase();

  if (nombre.includes('mochila') || nombre.includes('maletín') || nombre.includes('maletin')) {
    return '/img/laptop.png';
  }
  if (nombre.includes('portátil') || nombre.includes('portatil') || nombre.includes('laptop') || nombre.includes('notebook')) {
    return '/img/laptop.png';
  }
  if (nombre.includes('monitor') || nombre.includes('pantalla')) {
    return '/img/monitor.png';
  }
  if (nombre.includes('mouse') || nombre.includes('ratón') || nombre.includes('raton')) {
    return '/img/mouse.png';
  }
  if (nombre.includes('disco') || nombre.includes('hdd') || nombre.includes('ssd')) {
    return '/img/disco ssd.png';
  }
  if (nombre.includes('adaptador') || nombre.includes('wifi')) {
    return '/img/adaptador USB.png';
  }
  if (nombre.includes('microsd') || nombre.includes('sd') || nombre.includes('memoria') || nombre.includes('usb')) {
    return '/img/memoria usb.png';
  }
  if (nombre.includes('utp')) {
    return '/img/cable UTP.png';
  }
  if (nombre.includes('cable') || nombre.includes('hdmi')) {
    return '/img/cable.png';
  }
  if (nombre.includes('audífono') || nombre.includes('audifono') || nombre.includes('auricular')) {
    return '/img/audifonos.png';
  }
  if (nombre.includes('micrófono') || nombre.includes('microfono')) {
    return '/img/microfono usb.png';
  }
  if (nombre.includes('mini pc') || nombre.includes('pc')) {
    return '/img/mini pc.png';
  }
  if (nombre.includes('teclado')) {
    return '/img/teclado.png';
  }
  if (nombre.includes('cuaderno') || nombre.includes('libreta')) {
    return '/img/cuaderno.png';
  }

  if (producto.imagen && producto.imagen.trim()) {
    return producto.imagen.trim();
  }

  return '/img/laptop.png';
}
