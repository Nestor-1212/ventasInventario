import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { VentaService } from '../../core/services/venta.service';
import { ProductoService } from '../../core/services/producto.service';
import { AuthService } from '../../core/services/auth.service';
import { KpiDashboard, Venta } from '../../core/interfaces';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage {
  kpi: KpiDashboard = { ventasHoy: 0, montoVentasHoy: 0, deudaTotal: 0, productosStockBajo: 0, clientesConDeudaVencida: 0 };
  ventasPendientes: Venta[] = [];
  usuarioNombre = '';
  fechaHoy = '';

  constructor(
    private ventaSvc: VentaService,
    private productoSvc: ProductoService,
    private auth: AuthService,
    private router: Router
  ) {}

  async ionViewWillEnter() {
    this.usuarioNombre = this.auth.getUsuario()?.nombre ?? '';
    this.fechaHoy = new Date().toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long' });
    await this.cargarDatos();
  }

  async cargarDatos() {
    const [ventasHoy, deudaTotal, stockBajo, vencidas, todasVentas] = await Promise.all([
      this.ventaSvc.getVentasHoy(),
      this.ventaSvc.getTotalDeuda(),
      this.productoSvc.getStockBajo(),
      this.ventaSvc.getVencidas(),
      this.ventaSvc.getAll(),
    ]);

    this.kpi = {
      ventasHoy: ventasHoy.length,
      montoVentasHoy: ventasHoy.reduce((s, v) => s + v.total, 0),
      deudaTotal,
      productosStockBajo: stockBajo.length,
      clientesConDeudaVencida: vencidas.length,
    };

    this.ventasPendientes = todasVentas
      .filter(v => v.estado !== 'pagada')
      .sort((a, b) => new Date(b.fechaVenta).getTime() - new Date(a.fechaVenta).getTime())
      .slice(0, 5);
  }

  async recargar() {
    await this.cargarDatos();
  }

  async onRefresh(event: any) {
    await this.cargarDatos();
    event.target.complete();
  }

  ir(ruta: string) {
    this.router.navigate([ruta]);
  }

  get esAdmin(): boolean {
    return this.auth.esAdmin();
  }
}
