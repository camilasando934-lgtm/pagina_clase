
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface UsuarioAuth {
  id: string;
  nombre: string;
  email: string;
  rol: number | string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  usuario: UsuarioAuth;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = 'http://127.0.0.1:8000/auth';
  private readonly tokenKey = 'access_token';
  private readonly userKey = 'usuario_auth';

  constructor(private http: HttpClient) {}

  register(datos: {
    nombre: string;
    email: string;
    password: string;
    rol?: 'admin' | 'cliente';
  }): Observable<UsuarioAuth> {
    return this.http.post<UsuarioAuth>(`${this.apiUrl}/register`, {
      ...datos,
      rol: datos.rol ?? 'cliente',
    });
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login`, { email, password })
      .pipe(
        tap((res) => {
          localStorage.setItem(this.tokenKey, res.access_token);
          localStorage.setItem(this.userKey, JSON.stringify(res.usuario));
        })
      );
  }

  me(): Observable<UsuarioAuth> {
    return this.http.get<UsuarioAuth>(`${this.apiUrl}/me`);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getUsuario(): UsuarioAuth | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UsuarioAuth;
    } catch {
      return null;
    }
  }
  getRol(): number | string | null {
    return this.getUsuario()?.rol ?? null;
  }

  isLoggedIn(): boolean {
    return Boolean(this.getToken());
  }

  authHeaders(): HttpHeaders {
    const token = this.getToken();
    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }
}
