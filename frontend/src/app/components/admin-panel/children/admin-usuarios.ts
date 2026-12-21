
import { Component, OnInit } from '@angular/core';

export interface UsuarioAdmin {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: 1 | 2;
  pedidosCount: number;
}

@Component({
  selector: 'app-admin-usuarios',
  standalone: false,
  template: `
    <h3>Usuarios</h3>

    <form *ngIf="editando" (ngSubmit)="guardarEdicion()" class="edit-box">
      <input [(ngModel)]="editando.nombre" name="nombre" placeholder="Nombre" required />
      <input [(ngModel)]="editando.apellido" name="apellido" placeholder="Apellido" required />
      <select [(ngModel)]="editando.rol" name="rol">
        <option [ngValue]="1">1 - Admin</option>
        <option [ngValue]="2">2 - Cliente</option>
      </select>
      <button type="submit">Guardar</button>
      <button type="button" (click)="editando = null">Cancelar</button>
    </form>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Apellido</th>
            <th>Rol</th>
            <th>N.º de pedidos</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let u of usuarios">
            <td>{{ u.nombre }}</td>
            <td>{{ u.apellido }}</td>
            <td>{{ u.rol }}</td>
            <td>{{ u.pedidosCount }}</td>
            <td class="acciones">
              <button type="button" (click)="iniciarEdicion(u)">Editar</button>
              <button type="button" (click)="eliminar(u.id)">Eliminar</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; margin-top: 0.75rem; }
    th, td { border: 1px solid #e5e7eb; padding: 0.6rem; text-align: left; }
    .acciones, .edit-box { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem; }
  `],
})
export class AdminUsuarios implements OnInit {
  private readonly storageKey = 'admin_usuarios_local';
  usuarios: UsuarioAdmin[] = [];
  editando: UsuarioAdmin | null = null;

  ngOnInit(): void {
    const raw = localStorage.getItem(this.storageKey);
    if (raw) {
      this.usuarios = JSON.parse(raw);
      return;
    }

    const pedidos = JSON.parse(localStorage.getItem('pedidos_local') || '[]');
    const authUser = JSON.parse(localStorage.getItem('usuario_auth') || 'null');

    this.usuarios = [
      {
        id: '1',
        nombre: authUser?.nombre || 'Camila',
        apellido: authUser?.apellido || 'Sandoval',
        email: authUser?.email || 'admin@correo.com',
        rol: 1,
        pedidosCount: pedidos.length,
      },
      {
        id: '2',
        nombre: 'Sofía',
        apellido: 'Mendoza',
        email: 'sofia@correo.com',
        rol: 2,
        pedidosCount: 2,
      },
    ];
    this.guardarStorage();
  }

  iniciarEdicion(u: UsuarioAdmin): void {
    this.editando = { ...u };
  }

  guardarEdicion(): void {
    if (!this.editando) return;
    this.usuarios = this.usuarios.map((u) => (u.id === this.editando!.id ? this.editando! : u));
    this.editando = null;
    this.guardarStorage();
  }

  eliminar(id: string): void {
    this.usuarios = this.usuarios.filter((u) => u.id !== id);
    this.guardarStorage();
  }

  private guardarStorage(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.usuarios));
  }
}
