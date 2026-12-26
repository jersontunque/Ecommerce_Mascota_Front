import { Routes } from '@angular/router';
import { authGuard } from './auth-guard';
import { adminGuard } from './admin-guard';
import { Login } from './login/login';
import { Register } from './register/register';
import { Cliente } from './panels/cliente/cliente';
import { Citas } from './panels/cliente/citas/citas';
import { Admin } from './panels/admin/admin';
import { AdminProductosPagina } from './panels/admin/productos/productos';
import { AdminServiciosPagina } from './panels/admin/servicios/servicios';
import { AdminHorariosPagina } from './panels/admin/horarios/horarios';
import { AdminCitasPagina } from './panels/admin/citas/citas';
import { CarritoPagina } from './panels/cliente/carrito/carrito';
import { PedidosPagina } from './panels/cliente/pedidos/pedidos';
export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },

  // Tienda del cliente
  { path: '', component: Cliente, canActivate: [authGuard] },
  { path: 'citas', component: Citas, canActivate: [authGuard] },
{ path: 'carrito', component: CarritoPagina, canActivate: [authGuard] },
{ path: 'pedidos', component: PedidosPagina, canActivate: [authGuard] },
  // Panel de administración (solo rol admin)
  {
    path: 'admin',
    component: Admin,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'productos', pathMatch: 'full' },
      { path: 'productos', component: AdminProductosPagina },
      { path: 'servicios', component: AdminServiciosPagina },
      { path: 'horarios', component: AdminHorariosPagina },
      { path: 'citas', component: AdminCitasPagina },
    ],
  },

  { path: '**', redirectTo: '' },
];