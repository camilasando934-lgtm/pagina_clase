
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class RolGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  private normalizarRol(rol: unknown): 'admin' | 'cliente' | null {
    if (rol === 1 || rol === '1' || rol === 'admin') return 'admin';
    if (rol === 2 || rol === '2' || rol === 'cliente') return 'cliente';
    return null;
  }

  canActivate(route: ActivatedRouteSnapshot): boolean {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return false;
    }

    const rolesPermitidosRaw = (route.data['roles'] as unknown[] | undefined) ?? [];
    const rolesPermitidos = rolesPermitidosRaw
      .map((r) => this.normalizarRol(r))
      .filter((r): r is 'admin' | 'cliente' => r !== null);

    const rolActual = this.normalizarRol(this.authService.getRol());

    if (rolesPermitidos.length > 0 && (!rolActual || !rolesPermitidos.includes(rolActual))) {
      this.router.navigate([rolActual === 'admin' ? '/admin' : '/productos']);
      return false;
    }

    return true;
  }
}
