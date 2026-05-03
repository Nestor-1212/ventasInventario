import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ClienteService } from '../../core/services/cliente.service';
import { VentaService } from '../../core/services/venta.service';
import { PagoService } from '../../core/services/pago.service';
import { Cliente, Venta, Pago, EstadoVenta, TipoPago } from '../../core/interfaces';

@Component({
  selector: 'app-cliente-detalle',
  templateUrl: './cliente-detalle.page.html',
  styleUrls: ['./cliente-detalle.page.scss'],
  standalone: false,
})
export class ClienteDetallePage {
  cliente: Cliente | null = null;
  ventas: Venta[] = [];
  ventasPendientes: Venta[] = [];
  pagos: Pago[] = [];
  totalItems = 0;
  totalComprado = 0;
  deudaTotal = 0;
  mostrarPago = false;
  ventaSeleccionadaId = '';
  montoPago = 0;
  tipoPago: TipoPago = 'abono';
  notasPago = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private clienteSvc: ClienteService,
    private ventaSvc: VentaService,
    private pagoSvc: PagoService,
    private toastCtrl: ToastController
  ) {}

  async ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.cliente = await this.clienteSvc.getById(id);
    if (!this.cliente) { this.router.navigate(['/clientes']); return; }
    await this.cargar();
  }

  async cargar() {
    const id = this.cliente!.id;
    this.ventas = (await this.ventaSvc.getByCliente(id)).sort((a, b) =>
      new Date(b.fechaVenta).getTime() - new Date(a.fechaVenta).getTime()
    );
    this.ventasPendientes = this.ventas.filter(v => v.estado !== 'pagada');
    this.pagos = (await this.pagoSvc.getByCliente(id)).sort((a, b) =>
      new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
    );
    this.totalComprado = this.ventas.reduce((s, v) => s + v.total, 0);
    this.totalItems = this.ventas.reduce((s, v) => s + v.items.reduce((si, i) => si + i.cantidad, 0), 0);
    this.deudaTotal = this.ventasPendientes.reduce((s, v) => s + v.saldoPendiente, 0);
  }

  get colorSemaforo(): string {
    const dias = this.diasVencido;
    if (dias > 30) return '#dc2626';
    if (dias > 7) return '#d97706';
    return '#16a34a';
  }

  get mensajeSemaforo(): string {
    const dias = this.diasVencido;
    if (dias > 30) return `${dias} días de atraso — Deuda crítica`;
    if (dias > 7) return `${dias} días de atraso — Deuda vencida`;
    return 'Dentro del plazo';
  }

  get diasVencido(): number {
    const hoy = new Date();
    let max = 0;
    for (const v of this.ventasPendientes) {
      if (!v.fechaLimitePago) continue;
      const dias = Math.floor((hoy.getTime() - new Date(v.fechaLimitePago).getTime()) / 86400000);
      if (dias > max) max = dias;
    }
    return max;
  }

  colorEstado(e: EstadoVenta): string {
    return e === 'pagada' ? 'success' : e === 'parcial' ? 'warning' : 'danger';
  }

  etiquetaEstado(e: EstadoVenta): string {
    return e === 'pagada' ? 'Pagada' : e === 'parcial' ? 'Parcial' : 'Pendiente';
  }

  nuevaVenta() {
    this.router.navigate(['/nueva-venta'], { queryParams: { clienteId: this.cliente!.id } });
  }

  verVenta(v: Venta) {
    this.router.navigate(['/ventas', v.id]);
  }

  registrarPago() {
    this.ventaSeleccionadaId = this.ventasPendientes[0]?.id ?? '';
    this.montoPago = 0;
    this.tipoPago = 'abono';
    this.notasPago = '';
    this.mostrarPago = true;
  }

  cerrarPago() {
    this.mostrarPago = false;
  }

  async confirmarPago() {
    if (!this.ventaSeleccionadaId || !this.montoPago) return;
    const venta = this.ventas.find(v => v.id === this.ventaSeleccionadaId);
    if (!venta) return;
    try {
      const monto = this.tipoPago === 'pago_total' ? venta.saldoPendiente : this.montoPago;
      await this.pagoSvc.save({
        clienteId: this.cliente!.id,
        clienteNombre: this.cliente!.nombre,
        ventaId: this.ventaSeleccionadaId,
        monto,
        tipo: this.tipoPago,
        notas: this.notasPago,
      });
      await this.ventaSvc.actualizarPago(this.ventaSeleccionadaId, monto);
      const pago = await this.pagoSvc.getAll();
      const pagosVenta = pago.filter(p => p.ventaId === this.ventaSeleccionadaId);
      const ultimoPago = pagosVenta[pagosVenta.length - 1];

      this.cerrarPago();
      await this.cargar();
      await this.toast('Pago registrado exitosamente', 'success');

      if (ultimoPago) {
        this.router.navigate(['/comprobante', ultimoPago.id]);
      }
    } catch {
      await this.toast('Error al registrar el pago', 'danger');
    }
  }

  llamar() {
    window.open(`tel:${this.cliente?.telefono}`, '_system');
  }

  whatsapp() {
    const num = this.cliente?.telefono.replace(/\D/g, '');
    window.open(`https://wa.me/${num}`, '_system');
  }

  private async toast(msg: string, color: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 2000, color, position: 'top' });
    await t.present();
  }
}
