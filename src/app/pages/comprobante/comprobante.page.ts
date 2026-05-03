import { Component, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PagoService } from '../../core/services/pago.service';
import { VentaService } from '../../core/services/venta.service';
import { ClienteService } from '../../core/services/cliente.service';
import { Pago, Venta, Cliente } from '../../core/interfaces';
import * as QRCode from 'qrcode';

@Component({
  selector: 'app-comprobante',
  templateUrl: './comprobante.page.html',
  styleUrls: ['./comprobante.page.scss'],
  standalone: false,
})
export class ComprobantePage {
  @ViewChild('qrCanvas') qrCanvas!: ElementRef<HTMLCanvasElement>;

  pago: Pago | null = null;
  venta: Venta | null = null;
  cliente: Cliente | null = null;

  constructor(
    private route: ActivatedRoute,
    private pagoSvc: PagoService,
    private ventaSvc: VentaService,
    private clienteSvc: ClienteService
  ) {}

  async ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.pago = await this.pagoSvc.getById(id);
    if (!this.pago) return;
    this.venta = await this.ventaSvc.getById(this.pago.ventaId);
    this.cliente = await this.clienteSvc.getById(this.pago.clienteId);
    setTimeout(() => this.generarQR(), 300);
  }

  async generarQR() {
    if (!this.qrCanvas?.nativeElement || !this.cliente) return;
    const datos = JSON.stringify({
      nombre: this.cliente.nombre,
      telefono: this.cliente.telefono,
      deuda: this.venta?.saldoPendiente ?? 0,
      sistema: 'VentasFrank',
    });
    try {
      await QRCode.toCanvas(this.qrCanvas.nativeElement, datos, { width: 200, margin: 2 });
    } catch (e) {
      console.error('QR error', e);
    }
  }

  compartirWhatsApp() {
    if (!this.pago || !this.cliente) return;
    const tel = this.cliente.telefono.replace(/\D/g, '');
    const texto = encodeURIComponent(
      `✅ *Comprobante de Pago - VentasFrank*\n\n` +
      `👤 Cliente: ${this.pago.clienteNombre}\n` +
      `📅 Fecha: ${new Date(this.pago.fecha).toLocaleDateString('es-PA')}\n` +
      `💰 Monto pagado: $${this.pago.monto.toFixed(2)}\n` +
      `📋 Tipo: ${this.pago.tipo === 'pago_total' ? 'Pago total' : 'Abono parcial'}\n` +
      (this.venta ? `💳 Saldo restante: $${this.venta.saldoPendiente.toFixed(2)}\n` : '') +
      (this.pago.notas ? `📝 Notas: ${this.pago.notas}\n` : '') +
      `\n_Gracias por su compra_ 🙏`
    );
    window.open(`https://wa.me/${tel}?text=${texto}`, '_system');
  }
}
