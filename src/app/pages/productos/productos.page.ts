import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController, ToastController } from '@ionic/angular';
import { ProductoService } from '../../core/services/producto.service';
import { AuthService } from '../../core/services/auth.service';
import { Producto, Variante, TipoProducto } from '../../core/interfaces';

@Component({
  selector: 'app-productos',
  templateUrl: './productos.page.html',
  styleUrls: ['./productos.page.scss'],
  standalone: false,
})
export class ProductosPage {
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  busqueda = '';
  filtroTipo = '';
  esAdmin = false;
  mostrarForm = false;
  mostrarDetalle = false;
  editando: Producto | null = null;
  productoSeleccionado: Producto | null = null;
  form!: FormGroup;
  variantes: Partial<Variante>[] = [];

  tipos = [
    { val: '', label: 'Todos' },
    { val: 'ropa', label: 'Ropa' },
    { val: 'zapatillas', label: 'Zapatillas' },
    { val: 'gorras', label: 'Gorras' },
    { val: 'medias', label: 'Medias' },
    { val: 'otro', label: 'Otro' },
  ];

  constructor(
    private productoSvc: ProductoService,
    private auth: AuthService,
    private fb: FormBuilder,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  async ionViewWillEnter() {
    this.esAdmin = this.auth.esAdmin();
    await this.cargar();
  }

  async cargar() {
    this.productos = await this.productoSvc.getAll();
    this.filtrar();
  }

  filtrar() {
    let lista = this.productos;
    if (this.filtroTipo) lista = lista.filter(p => p.tipo === this.filtroTipo);
    if (this.busqueda) {
      const t = this.busqueda.toLowerCase();
      lista = lista.filter(p => p.nombre.toLowerCase().includes(t) || p.marca.toLowerCase().includes(t));
    }
    this.productosFiltrados = lista;
  }

  setFiltro(tipo: string) {
    this.filtroTipo = tipo;
    this.filtrar();
  }

  totalStock(p: Producto): number {
    return p.variantes.reduce((s, v) => s + (v.estado === 'disponible' ? v.cantidad : 0), 0);
  }

  tieneStockBajo(p: Producto): boolean {
    return p.variantes.some(v => v.cantidad <= p.stockMinimo && v.estado === 'disponible');
  }

  iconoTipo(tipo: TipoProducto): string {
    const m: Record<TipoProducto, string> = { ropa: 'shirt', zapatillas: 'footsteps', gorras: 'shield', medias: 'ellipse', otro: 'cube' };
    return m[tipo] ?? 'cube';
  }

  margen(p: Producto): number {
    if (!p.precioCosto || p.precioCosto === 0) return 0;
    return ((p.precioVenta - p.precioCosto) / p.precioCosto) * 100;
  }

  abrirFormulario() {
    this.editando = null;
    this.variantes = [{ color: '', talla: '', cantidad: 1, estado: 'disponible' }];
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      tipo: ['ropa', Validators.required],
      marca: [''],
      descripcion: [''],
      precioCosto: [0, [Validators.required, Validators.min(0)]],
      precioVenta: [0, [Validators.required, Validators.min(0)]],
      stockMinimo: [2],
    });
    this.mostrarForm = true;
  }

  editarProducto(p: Producto) {
    this.editando = p;
    this.variantes = p.variantes.map(v => ({ ...v }));
    this.form = this.fb.group({
      nombre: [p.nombre, Validators.required],
      tipo: [p.tipo, Validators.required],
      marca: [p.marca],
      descripcion: [p.descripcion],
      precioCosto: [p.precioCosto, [Validators.required, Validators.min(0)]],
      precioVenta: [p.precioVenta, [Validators.required, Validators.min(0)]],
      stockMinimo: [p.stockMinimo],
    });
    this.mostrarForm = true;
  }

  agregarVariante() {
    this.variantes.push({ color: '', talla: '', cantidad: 1, estado: 'disponible' });
  }

  quitarVariante(i: number) {
    this.variantes.splice(i, 1);
  }

  async guardar() {
    if (this.form.invalid) return;
    const data = { ...this.form.value, variantes: this.variantes as Variante[] };
    try {
      if (this.editando) {
        await this.productoSvc.update(this.editando.id, data);
        await this.toast('Producto actualizado', 'success');
      } else {
        await this.productoSvc.save(data);
        await this.toast('Producto guardado', 'success');
      }
      this.cerrarForm();
      await this.cargar();
    } catch {
      await this.toast('Error al guardar', 'danger');
    }
  }

  cerrarForm() {
    this.mostrarForm = false;
  }

  verDetalle(p: Producto) {
    this.productoSeleccionado = p;
    this.mostrarDetalle = true;
  }

  cerrarDetalle() {
    this.mostrarDetalle = false;
    this.productoSeleccionado = null;
  }

  async confirmarEliminar(p: Producto) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar producto',
      message: `¿Eliminar "${p.nombre}" y todas sus variantes?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            await this.productoSvc.delete(p.id);
            await this.toast('Producto eliminado', 'warning');
            await this.cargar();
          },
        },
      ],
    });
    await alert.present();
  }

  async onRefresh(event: any) {
    await this.cargar();
    event.target.complete();
  }

  private async toast(msg: string, color: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 2000, color, position: 'top' });
    await t.present();
  }
}
