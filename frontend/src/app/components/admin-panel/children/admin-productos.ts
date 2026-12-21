
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-productos',
  standalone: false,
  template: `
    <h3>CRUD de Productos</h3>

    <form (ngSubmit)="guardar()" class="form-grid">
      <input [(ngModel)]="form.nombre" name="nombre" placeholder="Nombre" required />
      <input [(ngModel)]="form.precio" name="precio" type="number" placeholder="Precio" required />
      <input [(ngModel)]="form.descripcion" name="descripcion" placeholder="Descripción" />
      <button type="submit">{{ editId ? 'Actualizar' : 'Crear' }}</button>
      <button *ngIf="editId" type="button" (click)="cancelar()">Cancelar</button>
    </form>

    <p *ngIf="msg">{{ msg }}</p>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Precio</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let p of productos">
            <td>{{ p.nombre }}</td>
            <td>{{ p.precio }} $</td>
            <td class="acciones">
              <button type="button" (click)="editar(p)">Editar</button>
              <button type="button" (click)="eliminar(p)">Eliminar</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .form-grid { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #e5e7eb; padding: 0.6rem; text-align: left; }
    .acciones { display: flex; gap: 0.5rem; }
  `],
})
export class AdminProductos implements OnInit {
  private readonly apiUrl = 'http://127.0.0.1:8000/productos';
  productos: any[] = [];
  editId: string | null = null;
  msg = '';
  form = { nombre: '', precio: 0, descripcion: '' };

  constructor(
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  private headers(): HeadersInit {
    const token = this.auth.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  cargar(): void {
    fetch(this.apiUrl, { headers: this.headers() })
      .then((r) => r.json())
      .then((data) => {
        this.productos = Array.isArray(data) ? data : data.productos ?? [];
        this.cdr.detectChanges();
      });
  }

  guardar(): void {
    const id = this.editId;
    const url = id ? `${this.apiUrl}/${id}` : this.apiUrl;
    const method = id ? 'PUT' : 'POST';

    fetch(url, {
      method,
      headers: this.headers(),
      body: JSON.stringify(this.form),
    })
      .then((r) => {
        if (!r.ok) throw new Error('Revisa el endpoint en FastAPI');
        return r.json();
      })
      .then(() => {
        this.msg = id ? 'Producto actualizado.' : 'Producto creado.';
        this.cancelar();
        this.cargar();
      })
      .catch((e) => (this.msg = e.message));
  }

  editar(p: any): void {
    this.editId = p.id ?? p._id;
    this.form = {
      nombre: p.nombre || '',
      precio: p.precio || 0,
      descripcion: p.descripcion || '',
    };
  }

  eliminar(p: any): void {
    const id = p.id ?? p._id;
    fetch(`${this.apiUrl}/${id}`, { method: 'DELETE', headers: this.headers() })
      .then(() => {
        this.msg = 'Producto eliminado.';
        this.cargar();
      });
  }

  cancelar(): void {
    this.editId = null;
    this.form = { nombre: '', precio: 0, descripcion: '' };
  }
}

