import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { VentaService } from '../../core/services/venta.service';
import { PagoService } from '../../core/services/pago.service';
import { ClienteService } from '../../core/services/cliente.service';
import { Venta, Pago, TipoPago } from '../../core/interfaces';

@Component({
  selector: 'app-pagos',
  templateUrl: './pagos.page.html',
  styleUrls: ['./pagos.page.scss'],
  standalone: false,
})
export class PagosPage {
  ventasPendientes: Venta[] = [];
  ventasPendientesFiltradas: Venta[] = [];
  pagos: Pago[] = [];
  pagosFiltrados: Pago[] = [];
  busqueda = '';
  deudaTotal = 0;
  ventasVencidas = 0;
  mostrarCobro = false;
  ventaActiva: Venta | null = null;
  tipoPago: TipoPago = 'pago_total';
  montoCobro = 0;
  notasCobro = '';

  constructor(
    private ventaSvc: VentaService,
    private pagoSvc: PagoService,
    private clienteSvc: ClienteService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  async ionViewWillEnter() {
    await this.cargar();
  }

  async cargar() {
    const [ventas, pagos] = await Promise.all([this.ventaSvc.getAll(), this.pagoSvc.getAll()]);
    this.ventasPendientes = ventas.filter(v => v.estado !== 'pagada').sort((a, b) =>
      new Date(b.fechaVenta).getTime() - new Date(a.fechaVenta).getTime()
    );
    this.pagos = pagos.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()).slice(0, 20);
    this.deudaTotal = this.ventasPendientes.reduce((s, v) => s + v.saldoPendiente, 0);
    const hoy = new Date();
    this.ventasVencidas = this.ventasPendientes.filter(v => v.fechaLimitePago && new Date(v.fechaLimitePago) < hoy).length;
    this.filtrar();
  }

  filtrar() {
    const t = this.busqueda.toLowerCase();
    this.ventasPendientesFiltradas = t ? this.ventasPendientes.filter(v => v.clienteNombre.toLowerCase().includes(t)) : this.ventasPendientes;
    this.pagosFiltrados = t ? this.pagos.filter(p => p.clienteNombre.toLowerCase().includes(t)) : this.pagos;
  }

  colorDeuda(v: Venta): string {
    if (!v.fechaLimitePago) return '#6b7280';
    const dias = Math.floor((new Date().getTime() - new Date(v.fechaLimitePago).getTime()) / 86400000);
    if (dias > 30) return '#dc2626';
    if (dias > 0) return '#d97706';
    return '#16a34a';
  }

  cobrar(v: Venta) {
    this.ventaActiva = v;
    this.tipoPago = 'pago_total';
    this.montoCobro = 0;
    this.notasCobro = '';
    this.mostrarCobro = true;
  }

  cerrarCobro() {
    this.mostrarCobro = false;
    this.ventaActiva = null;
  }

  async confirmarCobro() {
    if (!this.ventaActiva) return;
    const monto = this.tipoPago === 'pago_total' ? this.ventaActiva.saldoPendiente : this.montoCobro;
    if (!monto || monto <= 0) return;
    try {
      const cliente = await this.clienteSvc.getById(this.ventaActiva.clienteId);
      await this.pagoSvc.save({
        clienteId: this.ventaActiva.clienteId,
        clienteNombre: this.ventaActiva.clienteNombre,
        ventaId: this.ventaActiva.id,
        monto,
        tipo: this.tipoPago,
        notas: this.notasCobro,
      });
      await this.ventaSvc.actualizarPago(this.ventaActiva.id, monto);
      const todosPagos = await this.pagoSvc.getAll();
      const ultimoPago = todosPagos.filter(p => p.ventaId === this.ventaActiva!.id).pop();
      this.cerrarCobro();
      await this.cargar();
      const t = await this.toastCtrl.create({ message: 'Pago registrado', duration: 2000, color: 'success', position: 'top' });
      await t.present();
      if (ultimoPago) this.router.navigate(['/comprobante', ultimoPago.id]);
    } catch {
      const t = await this.toastCtrl.create({ message: 'Error al registrar pago', duration: 2000, color: 'danger', position: 'top' });
      await t.present();
    }
  }

  verComprobante(p: Pago) {
    this.router.navigate(['/comprobante', p.id]);
  }

  async onRefresh(event: any) {
    await this.cargar();
    event.target.complete();
  }
}
