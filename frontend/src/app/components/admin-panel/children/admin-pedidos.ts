
import { Component, OnInit } from '@angular/core';
import { CarritoService, PedidoLocal } from '../../../services/carrito.service';

@Component({
  selector: 'app-admin-pedidos',
  standalone: false,
  template: `
    <h3>CRUD de Pedidos</h3>
    <p *ngIf="!pedidos.length">No hay pedidos registrados.</p>

    <div class="table-wrap" *ngIf="pedidos.length">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Fecha</th>
            <th>Total</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let p of pedidos">
            <td>{{ p.id }}</td>
            <td>{{ p.fecha }}</td>
            <td>{{ p.total }} $</td>
            <td><button type="button" (click)="eliminar(p.id)">Eliminar</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; margin-top: 0.75rem; }
    th, td { border: 1px solid #e5e7eb; padding: 0.6rem; text-align: left; }
  `],
})
export class AdminPedidos implements OnInit {
  private readonly key = 'pedidos_local';
  pedidos: PedidoLocal[] = [];

  constructor(private carrito: CarritoService) {}

  ngOnInit(): void {
    this.pedidos = this.carrito.obtenerPedidos();
  }

  eliminar(id: string): void {
    this.pedidos = this.pedidos.filter((p) => p.id !== id);
    localStorage.setItem(this.key, JSON.stringify(this.pedidos));
  }
}

