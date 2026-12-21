
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ItemPedido {
  producto_id: number;
  nombre: string;
  precio: number;
  cantidad: number;
}

export interface PedidoCrear {
  items: ItemPedido[];
  notas?: string;
}

export interface PedidoRespuesta {
  id: string;
  usuario_id: string;
  usuario_email: string;
  items: ItemPedido[];
  total: number;
  estado: 'pendiente' | 'confirmado' | 'cancelado';
  notas: string;
  creado_en: string;
}

@Injectable({
  providedIn: 'root',
})
export class PedidosService {
  private readonly apiUrl = 'http://127.0.0.1:8000/pedidos';

  constructor(private http: HttpClient) {}

  crearPedido(payload: PedidoCrear): Observable<PedidoRespuesta> {
    return this.http.post<PedidoRespuesta>(this.apiUrl, payload);
  }

  listarPedidos(): Observable<PedidoRespuesta[]> {
    return this.http.get<PedidoRespuesta[]>(this.apiUrl);
  }

  obtenerPedido(id: string): Observable<PedidoRespuesta> {
    return this.http.get<PedidoRespuesta>(`${this.apiUrl}/${id}`);
  }
}
