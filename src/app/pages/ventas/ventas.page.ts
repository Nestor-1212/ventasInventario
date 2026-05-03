import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { VentaService } from '../../core/services/venta.service';
import { Venta, EstadoVenta } from '../../core/interfaces';

@Component({
  selector: 'app-ventas',
  templateUrl: './ventas.page.html',
  styleUrls: ['./ventas.page.scss'],
  standalone: false,
})
export class VentasPage {
  ventas: Venta[] = [];
  ventasFiltradas: Venta[] = [];
  busqueda = '';
  filtroActivo = '';

  filtros = [
    { val: '', label: 'Todas' },
    { val: 'pendiente', label: 'Pendiente' },
    { val: 'parcial', label: 'Parcial' },
    { val: 'pagada', label: 'Pagada' },
  ];

  constructor(private ventaSvc: VentaService, private router: Router) {}

  async ionViewWillEnter() {
    await this.cargar();
  }

  async cargar() {
    this.ventas = (await this.ventaSvc.getAll()).sort((a, b) =>
      new Date(b.fechaVenta).getTime() - new Date(a.fechaVenta).getTime()
    );
    this.filtrar();
  }

  filtrar() {
    let lista = this.ventas;
    if (this.filtroActivo) lista = lista.filter(v => v.estado === this.filtroActivo);
    if (this.busqueda) {
      const t = this.busqueda.toLowerCase();
      lista = lista.filter(v => v.clienteNombre.toLowerCase().includes(t));
    }
    this.ventasFiltradas = lista;
  }

  setFiltro(val: string) {
    this.filtroActivo = val;
    this.filtrar();
  }

  colorEstado(e: EstadoVenta): string {
    return e === 'pagada' ? 'success' : e === 'parcial' ? 'warning' : 'danger';
  }

  etiquetaEstado(e: EstadoVenta): string {
    return e === 'pagada' ? 'Pagada' : e === 'parcial' ? 'Parcial' : 'Pendiente';
  }

  iconoEstado(e: EstadoVenta): string {
    return e === 'pagada' ? 'checkmark-circle' : e === 'parcial' ? 'time' : 'alert-circle';
  }

  itemsPreview(v: Venta): string {
    return v.items.map(i => i.productoNombre).slice(0, 2).join(', ') + (v.items.length > 2 ? '...' : '');
  }

  verDetalle(v: Venta) {
    this.router.navigate(['/ventas', v.id]);
  }

  async onRefresh(event: any) {
    await this.cargar();
    event.target.complete();
  }
}
