import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { ClienteService } from '../../core/services/cliente.service';
import { VentaService } from '../../core/services/venta.service';
import { Cliente } from '../../core/interfaces';

@Component({
  selector: 'app-cliente-lista',
  templateUrl: './cliente-lista.page.html',
  styleUrls: ['./cliente-lista.page.scss'],
  standalone: false,
})
export class ClienteListaPage {
  clientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];
  busqueda = '';
  mostrarForm = false;
  editando: Cliente | null = null;
  form!: FormGroup;
  deudaCliente: Record<string, number> = {};
  diasVencido: Record<string, number> = {};

  constructor(
    private clienteSvc: ClienteService,
    private ventaSvc: VentaService,
    private fb: FormBuilder,
    private router: Router,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  async ionViewWillEnter() {
    await this.cargar();
  }

  async cargar() {
    this.clientes = await this.clienteSvc.getAll();
    const ventas = await this.ventaSvc.getAll();
    const hoy = new Date();

    this.deudaCliente = {};
    this.diasVencido = {};

    for (const c of this.clientes) {
      const ventasCliente = ventas.filter(v => v.clienteId === c.id && v.estado !== 'pagada');
      this.deudaCliente[c.id] = ventasCliente.reduce((s, v) => s + v.saldoPendiente, 0);

      const maxAtraso = ventasCliente.reduce((max, v) => {
        if (!v.fechaLimitePago) return max;
        const dias = Math.floor((hoy.getTime() - new Date(v.fechaLimitePago).getTime()) / 86400000);
        return dias > max ? dias : max;
      }, 0);
      this.diasVencido[c.id] = maxAtraso;
    }

    this.filtrar();
  }

  filtrar() {
    if (!this.busqueda) {
      this.clientesFiltrados = this.clientes;
      return;
    }
    const t = this.busqueda.toLowerCase();
    this.clientesFiltrados = this.clientes.filter(c =>
      c.nombre.toLowerCase().includes(t) || c.telefono.includes(t)
    );
  }

  colorDeuda(id: string): string {
    const dias = this.diasVencido[id] ?? 0;
    if (dias > 30) return 'danger';
    if (dias > 7) return 'warning';
    return 'success';
  }

  etiquetaDeuda(id: string): string {
    const dias = this.diasVencido[id] ?? 0;
    if (dias > 0) return `${dias}d vencido`;
    return 'Al día';
  }

  verDetalle(c: Cliente) {
    this.router.navigate(['/clientes', c.id]);
  }

  abrirFormulario() {
    this.editando = null;
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      telefono: ['', Validators.required],
      direccion: [''],
      limiteDias: [30],
      notas: [''],
    });
    this.mostrarForm = true;
  }

  editarCliente(c: Cliente) {
    this.editando = c;
    this.form = this.fb.group({
      nombre: [c.nombre, Validators.required],
      telefono: [c.telefono, Validators.required],
      direccion: [c.direccion],
      limiteDias: [c.limiteDias ?? 30],
      notas: [c.notas],
    });
    this.mostrarForm = true;
  }

  async guardar() {
    if (this.form.invalid) return;
    try {
      if (this.editando) {
        await this.clienteSvc.update(this.editando.id, this.form.value);
        await this.toast('Cliente actualizado', 'success');
      } else {
        await this.clienteSvc.save(this.form.value);
        await this.toast('Cliente guardado', 'success');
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

  async confirmarEliminar(c: Cliente) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar cliente',
      message: `¿Eliminar a "${c.nombre}"? Sus ventas y pagos se conservarán.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            await this.clienteSvc.delete(c.id);
            await this.toast('Cliente eliminado', 'warning');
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
