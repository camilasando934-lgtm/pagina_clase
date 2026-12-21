
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Login } from './components/login/login';
import { AdminPanel } from './components/admin-panel/admin-panel';
import { Productos } from './components/productos/productos';
import { Pedidos } from './components/pedidos/pedidos';
import { RolGuard } from './guards/rol.guard';
import { AdminUsuarios } from './components/admin-panel/children/admin-usuarios';
import { AdminPedidos } from './components/admin-panel/children/admin-pedidos';
import { AdminProductos } from './components/admin-panel/children/admin-productos';
import { AdminReportes } from './components/admin-panel/children/admin-reportes';

const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  {
    path: 'productos',
    component: Productos,
    canActivate: [RolGuard],
    data: { roles: ['admin', 'cliente', 1, 2] },
  },
  {
    path: 'pedidos',
    component: Pedidos,
    canActivate: [RolGuard],
    data: { roles: ['admin', 'cliente', 1, 2] },
  },
  {
  path: 'admin',
  component: AdminPanel,
  canActivate: [RolGuard],
  data: { roles: ['admin', 1] },
  children: [
    { path: '', redirectTo: 'usuarios', pathMatch: 'full' },
    { path: 'usuarios', component: AdminUsuarios },
    { path: 'pedidos', component: AdminPedidos },
    { path: 'productos', component: AdminProductos },
    { path: 'reportes', component: AdminReportes },
  ],
},
  { path: '**', redirectTo: 'login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
