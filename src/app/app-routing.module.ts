import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard, AdminGuard } from './core/guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadChildren: () => import('./pages/login/login.module').then(m => m.LoginPageModule),
  },
  {
    path: 'dashboard',
    loadChildren: () => import('./pages/dashboard/dashboard.module').then(m => m.DashboardPageModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'productos',
    loadChildren: () => import('./pages/productos/productos.module').then(m => m.ProductosPageModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'clientes',
    loadChildren: () => import('./pages/cliente-lista/cliente-lista.module').then(m => m.ClienteListaPageModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'clientes/:id',
    loadChildren: () => import('./pages/cliente-detalle/cliente-detalle.module').then(m => m.ClienteDetallePageModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'ventas',
    loadChildren: () => import('./pages/ventas/ventas.module').then(m => m.VentasPageModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'nueva-venta',
    loadChildren: () => import('./pages/nueva-venta/nueva-venta.module').then(m => m.NuevaVentaPageModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'ventas/:id',
    loadChildren: () => import('./pages/venta-detalle/venta-detalle.module').then(m => m.VentaDetallePageModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'pagos',
    loadChildren: () => import('./pages/pagos/pagos.module').then(m => m.PagosPageModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'comprobante/:id',
    loadChildren: () => import('./pages/comprobante/comprobante.module').then(m => m.ComprobantePageModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'proveedores',
    loadChildren: () => import('./pages/proveedores/proveedores.module').then(m => m.ProveedoresPageModule),
    canActivate: [AuthGuard],
  },
  {
    path: 'reportes',
    loadChildren: () => import('./pages/reportes/reportes.module').then(m => m.ReportesPageModule),
    canActivate: [AuthGuard, AdminGuard],
  },
  {
    path: 'configuracion',
    loadChildren: () => import('./pages/configuracion/configuracion.module').then(m => m.ConfiguracionPageModule),
    canActivate: [AuthGuard],
  },
  { path: '**', redirectTo: 'login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
