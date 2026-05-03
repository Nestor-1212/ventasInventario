import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { VentaService } from '../../core/services/venta.service';
import { Venta, EstadoVenta } from '../../core/interfaces';

@Component({
  selector: 'app-venta-detalle',
  templateUrl: './venta-detalle.page.html',
  styleUrls: ['./venta-detalle.page.scss'],
  standalone: false,
})
export class VentaDetallePage {
  venta: Venta | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ventaSvc: VentaService
  ) {}

  async ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.venta = await this.ventaSvc.getById(id);
    if (!this.venta) this.router.navigate(['/ventas']);
  }

  get estaVencida(): boolean {
    if (!this.venta?.fechaLimitePago) return false;
    return new Date(this.venta.fechaLimitePago) < new Date();
  }

  iconoEstado(e: EstadoVenta): string {
    return e === 'pagada' ? 'checkmark-circle' : e === 'parcial' ? 'time' : 'alert-circle';
  }

  etiquetaEstado(e: EstadoVenta): string {
    return e === 'pagada' ? 'Pagada' : e === 'parcial' ? 'Pago parcial' : 'Pendiente de pago';
  }

  verCliente() {
    this.router.navigate(['/clientes', this.venta?.clienteId]);
  }

  irACliente() {
    this.router.navigate(['/clientes', this.venta?.clienteId]);
  }
}
