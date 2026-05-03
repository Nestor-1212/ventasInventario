import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ClienteService } from '../../core/services/cliente.service';
import { ProductoService } from '../../core/services/producto.service';
import { VentaService } from '../../core/services/venta.service';
import { Cliente, Producto, Variante, ItemVenta } from '../../core/interfaces';

@Component({
  selector: 'app-nueva-venta',
  templateUrl: './nueva-venta.page.html',
  styleUrls: ['./nueva-venta.page.scss'],
  standalone: false,
})
export class NuevaVentaPage {
  clienteSeleccionado: Cliente | null = null;
  itemsVenta: ItemVenta[] = [];
  montoAbonado = 0;
  notas = '';
  fechaLimite = '';
  mostrarClientes = false;
  mostrarProductos = false;
  busCliente = '';
  busProducto = '';
  clientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private clienteSvc: ClienteService,
    private productoSvc: ProductoService,
    private ventaSvc: VentaService,
    private toastCtrl: ToastController
  ) {}

  async ionViewWillEnter() {
    this.clientes = await this.clienteSvc.getAll();
    this.clientesFiltrados = this.clientes;
    this.productos = await this.productoSvc.getAll();
    this.productosFiltrados = this.productos;
    this.itemsVenta = [];
    this.montoAbonado = 0;
    this.notas = '';
    this.fechaLimite = '';

    const cid = this.route.snapshot.queryParamMap.get('clienteId');
    if (cid) {
      this.clienteSeleccionado = await this.clienteSvc.getById(cid);
    }
  }

  get total(): number {
    return this.itemsVenta.reduce((s, i) => s + i.precioVenta * i.cantidad, 0);
  }

  get pendiente(): number {
    return Math.max(0, this.total - (this.montoAbonado || 0));
  }

  get puedeConfirmar(): boolean {
    return !!this.clienteSeleccionado && this.itemsVenta.length > 0;
  }

  abrirSelectorCliente() {
    this.busCliente = '';
    this.clientesFiltrados = this.clientes;
    this.mostrarClientes = true;
  }

  filtrarClientes() {
    const t = this.busCliente.toLowerCase();
    this.clientesFiltrados = this.clientes.filter(c =>
      c.nombre.toLowerCase().includes(t) || c.telefono.includes(t)
    );
  }

  seleccionarCliente(c: Cliente) {
    this.clienteSeleccionado = c;
    this.mostrarClientes = false;
  }

  abrirSelectorProducto() {
    this.busProducto = '';
    this.productosFiltrados = this.productos;
    this.mostrarProductos = true;
  }

  filtrarProductos() {
    const t = this.busProducto.toLowerCase();
    this.productosFiltrados = this.productos.filter(p =>
      p.nombre.toLowerCase().includes(t) || p.marca.toLowerCase().includes(t)
    );
  }

  variantesDisponibles(p: Producto): Variante[] {
    return p.variantes.filter(v => v.estado === 'disponible' && v.cantidad > 0);
  }

  agregarItem(p: Producto, v: Variante) {
    const existe = this.itemsVenta.find(i => i.varianteId === v.id);
    if (existe) {
      existe.cantidad = Math.min(existe.cantidad + 1, v.cantidad);
    } else {
      this.itemsVenta.push({
        productoId: p.id,
        productoNombre: p.nombre,
        varianteId: v.id,
        varianteSku: v.sku,
        varianteDescripcion: `${v.color} / ${v.talla}`,
        precioVenta: p.precioVenta,
        cantidad: 1,
      });
    }
    this.mostrarProductos = false;
  }

  cambiarCantidad(i: number, delta: number) {
    const item = this.itemsVenta[i];
    const nueva = item.cantidad + delta;
    if (nueva <= 0) {
      this.itemsVenta.splice(i, 1);
    } else {
      item.cantidad = nueva;
    }
  }

  quitarItem(i: number) {
    this.itemsVenta.splice(i, 1);
  }

  async confirmarVenta() {
    if (!this.puedeConfirmar) return;
    try {
      await this.ventaSvc.save({
        clienteId: this.clienteSeleccionado!.id,
        clienteNombre: this.clienteSeleccionado!.nombre,
        items: this.itemsVenta,
        total: this.total,
        montoAbonado: this.montoAbonado || 0,
        fechaLimitePago: this.fechaLimite || undefined,
        notas: this.notas || undefined,
      });
      const t = await this.toastCtrl.create({ message: 'Venta registrada exitosamente', duration: 2000, color: 'success', position: 'top' });
      await t.present();
      this.router.navigate(['/ventas'], { replaceUrl: true });
    } catch (e) {
      const t = await this.toastCtrl.create({ message: 'Error al registrar la venta', duration: 2000, color: 'danger', position: 'top' });
      await t.present();
    }
  }
}
