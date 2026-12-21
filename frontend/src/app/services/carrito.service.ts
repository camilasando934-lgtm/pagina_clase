
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ItemCarrito {
  id: string;
  nombre: string;
  precio: number;
  cantidad: number;
}

export interface PedidoLocal {
  id: string;
  fecha: string;
  items: ItemCarrito[];
  total: number;
}

@Injectable({ providedIn: 'root' })
export class CarritoService {
  private readonly cartKey = 'carrito_local';
  private readonly pedidosKey = 'pedidos_local';

  private itemsSubject = new BehaviorSubject<ItemCarrito[]>(this.leerItems());
  items$ = this.itemsSubject.asObservable();

  private leerItems(): ItemCarrito[] {
    try {
      return JSON.parse(localStorage.getItem(this.cartKey) || '[]');
    } catch {
      return [];
    }
  }

  private guardarItems(items: ItemCarrito[]): void {
    localStorage.setItem(this.cartKey, JSON.stringify(items));
    this.itemsSubject.next(items);
  }

  agregar(producto: { id?: string; _id?: string; nombre: string; precio?: number }): void {
    const id = producto.id ?? producto._id ?? producto.nombre;
    const precio = producto.precio ?? 0;
    const actual = [...this.itemsSubject.value];
    const idx = actual.findIndex((i) => i.id === id);

    if (idx >= 0) {
      actual[idx] = { ...actual[idx], cantidad: actual[idx].cantidad + 1 };
    } else {
      actual.push({ id, nombre: producto.nombre, precio, cantidad: 1 });
    }
    this.guardarItems(actual);
  }

  vaciar(): void {
    this.guardarItems([]);
  }

  total(): number {
    return this.itemsSubject.value.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  }

  pagar(): PedidoLocal | null {
    const items = this.itemsSubject.value;
    if (!items.length) return null;

    const pedidos: PedidoLocal[] = this.obtenerPedidos();
    const nuevo: PedidoLocal = {
      id: `PED-${Date.now()}`,
      fecha: new Date().toLocaleString(),
      items,
      total: this.total(),
    };
    localStorage.setItem(this.pedidosKey, JSON.stringify([nuevo, ...pedidos]));
    this.vaciar();
    return nuevo;
  }

  obtenerPedidos(): PedidoLocal[] {
    try {
      return JSON.parse(localStorage.getItem(this.pedidosKey) || '[]');
    } catch {
      return [];
    }
  }
}
