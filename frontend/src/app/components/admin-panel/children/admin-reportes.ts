
import { Component, OnInit } from '@angular/core';
import { CarritoService } from '../../../services/carrito.service';

@Component({
  selector: 'app-admin-reportes',
  standalone: false,
  template: `
    <h3>Reportes</h3>
    <div class="cards">
      <div class="metric">
        <span>Usuarios registrados</span>
        <strong>{{ totalUsuarios }}</strong>
      </div>
      <div class="metric">
        <span>Producto más vendido</span>
        <strong>{{ productoMasVendido }}</strong>
      </div>
    </div>
  `,
  styles: [`
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-top: 1rem; }
    .metric { border: 1px solid #e5e7eb; border-radius: 10px; padding: 1rem; display: flex; flex-direction: column; gap: 0.4rem; }
    strong { font-size: 1.35rem; }
  `],
})
export class AdminReportes implements OnInit {
  totalUsuarios = 0;
  productoMasVendido = 'Sin ventas aún';

  constructor(private carrito: CarritoService) {}

  ngOnInit(): void {
    const usuarios = JSON.parse(localStorage.getItem('admin_usuarios_local') || '[]');
    this.totalUsuarios = usuarios.length || 1;

    const conteo = new Map<string, number>();
    for (const pedido of this.carrito.obtenerPedidos()) {
      for (const item of pedido.items || []) {
        conteo.set(item.nombre, (conteo.get(item.nombre) || 0) + item.cantidad);
      }
    }

    let mejorNombre = '';
    let mejorCantidad = 0;
    for (const [nombre, cant] of conteo.entries()) {
      if (cant > mejorCantidad) {
        mejorCantidad = cant;
        mejorNombre = nombre;
      }
    }

    if (mejorNombre) {
      this.productoMasVendido = `${mejorNombre} (${mejorCantidad})`;
    }
  }
}

