
import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, UsuarioAuth } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = '';
  password = '';
  cargando = false;
  errorMsg = '';
  usuarioActual: UsuarioAuth | null = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  iniciarSesion(): void {
    this.errorMsg = '';
    this.cargando = true;

    this.authService.login(this.email, this.password).subscribe({
      next: (res) => {
        console.log('1. login ok', res);
        this.usuarioActual = res.usuario;

        this.authService.me().subscribe({
          next: (perfil) => {
            console.log('2. me ok', perfil);
            this.usuarioActual = perfil;
            this.cargando = false;
            this.cdr.detectChanges();

            const esAdmin = perfil.rol === 1 || perfil.rol === 'admin';
            this.router.navigate([esAdmin ? '/admin' : '/productos']);
          },
          error: (err) => {
            console.log('me error', err);
            this.cargando = false;
            this.errorMsg = 'Login ok, pero falló la validación de /auth/me.';
            this.cdr.detectChanges();
          },
        });
      },
      error: (err) => {
        console.log('login error', err);
        this.cargando = false;
        this.errorMsg = err?.error?.detail || 'Credenciales inválidas.';
        this.cdr.detectChanges();
      },
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.usuarioActual = null;
  }
}
