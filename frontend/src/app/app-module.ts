
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { AuthInterceptor } from './interceptors/auth.interceptor';
import { Login } from './components/login/login';
import { AdminPanel } from './components/admin-panel/admin-panel';
import { Productos } from './components/productos/productos';
import { Pedidos } from './components/pedidos/pedidos';

import { AdminUsuarios } from './components/admin-panel/children/admin-usuarios';
import { AdminPedidos } from './components/admin-panel/children/admin-pedidos';
import { AdminProductos } from './components/admin-panel/children/admin-productos';
import { AdminReportes } from './components/admin-panel/children/admin-reportes';

@NgModule({
  declarations: [
    App,
    Login,
    AdminPanel,
    Productos,
    Pedidos,
    AdminUsuarios,
    AdminPedidos,
    AdminProductos,
    AdminReportes,
  ],
  imports: [BrowserModule, AppRoutingModule, HttpClientModule, FormsModule],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
  ],
  bootstrap: [App],
})
export class AppModule {}
