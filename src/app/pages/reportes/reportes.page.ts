import { Component } from '@angular/core';
import { VentaService } from '../../core/services/venta.service';
import { ClienteService } from '../../core/services/cliente.service';
import { ProductoService } from '../../core/services/producto.service';

@Component({
  selector: 'app-reportes',
  templateUrl: './reportes.page.html',
  styleUrls: ['./reportes.page.scss'],
  standalone: false,
})
export class ReportesPage {
  totalVentas = 0;
  totalCobrado = 0;
  totalDeuda = 0;
  margenTotal = 0;
  topClientesDeuda: { nombre: string; telefono: string; deuda: number; vencida: boolean }[] = [];
  topProductos: { nombre: string; tipo: string; cantidad: number; margen: number }[] = [];
  resumen = { pagadas: 0, parciales: 0, pendientes: 0 };

  constructor(
    private ventaSvc: VentaService,
    private clienteSvc: ClienteService,
    private productoSvc: ProductoService
  ) {}

  async ionViewWillEnter() {
    await this.cargar();
  }

  async cargar() {
    const [ventas, clientes, productos] = await Promise.all([
      this.ventaSvc.getAll(),
      this.clienteSvc.getAll(),
      this.productoSvc.getAll(),
    ]);

    this.totalVentas = ventas.reduce((s, v) => s + v.total, 0);
    this.totalCobrado = ventas.reduce((s, v) => s + v.montoAbonado, 0);
    this.totalDeuda = ventas.reduce((s, v) => s + v.saldoPendiente, 0);

    this.resumen = {
      pagadas: ventas.filter(v => v.estado === 'pagada').length,
      parciales: ventas.filter(v => v.estado === 'parcial').length,
      pendientes: ventas.filter(v => v.estado === 'pendiente').length,
    };

    // Calcular margen total
    const conteo: Record<string, number> = {};
    for (const v of ventas) {
      for (const item of v.items) {
        conteo[item.productoId] = (conteo[item.productoId] || 0) + item.cantidad;
      }
    }
    this.margenTotal = productos.reduce((s, p) => {
      const cant = conteo[p.id] || 0;
      return s + cant * (p.precioVenta - p.precioCosto);
    }, 0);

    // Top clientes por deuda
    const hoy = new Date();
    const deudaMap: Record<string, number> = {};
    const vencidaMap: Record<string, boolean> = {};
    for (const v of ventas.filter(v2 => v2.saldoPendiente > 0)) {
      deudaMap[v.clienteId] = (deudaMap[v.clienteId] || 0) + v.saldoPendiente;
      if (v.fechaLimitePago && new Date(v.fechaLimitePago) < hoy) {
        vencidaMap[v.clienteId] = true;
      }
    }
    this.topClientesDeuda = clientes
      .filter(c => (deudaMap[c.id] || 0) > 0)
      .map(c => ({ nombre: c.nombre, telefono: c.telefono, deuda: deudaMap[c.id], vencida: !!vencidaMap[c.id] }))
      .sort((a, b) => b.deuda - a.deuda)
      .slice(0, 5);

    // Top productos
    this.topProductos = productos
      .map(p => ({
        nombre: p.nombre,
        tipo: p.tipo,
        cantidad: conteo[p.id] || 0,
        margen: (conteo[p.id] || 0) * (p.precioVenta - p.precioCosto),
      }))
      .filter(p => p.cantidad > 0)
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 5);
  }

  async onRefresh(event: any) {
    await this.cargar();
    event.target.complete();
  }
}
