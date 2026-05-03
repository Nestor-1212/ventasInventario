import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController, ToastController } from '@ionic/angular';
import { ProveedorService } from '../../core/services/proveedor.service';
import { Proveedor } from '../../core/interfaces';

@Component({
  selector: 'app-proveedores',
  templateUrl: './proveedores.page.html',
  styleUrls: ['./proveedores.page.scss'],
  standalone: false,
})
export class ProveedoresPage {
  proveedores: Proveedor[] = [];
  mostrarForm = false;
  editando: Proveedor | null = null;
  form!: FormGroup;

  constructor(
    private proveedorSvc: ProveedorService,
    private fb: FormBuilder,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  async ionViewWillEnter() {
    await this.cargar();
  }

  async cargar() {
    this.proveedores = await this.proveedorSvc.getAll();
  }

  abrirFormulario() {
    this.editando = null;
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      telefono: ['', Validators.required],
      productos: [''],
      notas: [''],
    });
    this.mostrarForm = true;
  }

  editarProveedor(p: Proveedor) {
    this.editando = p;
    this.form = this.fb.group({
      nombre: [p.nombre, Validators.required],
      telefono: [p.telefono, Validators.required],
      productos: [p.productos],
      notas: [p.notas],
    });
    this.mostrarForm = true;
  }

  async guardar() {
    if (this.form.invalid) return;
    try {
      if (this.editando) {
        await this.proveedorSvc.update(this.editando.id, this.form.value);
        await this.toast('Proveedor actualizado', 'success');
      } else {
        await this.proveedorSvc.save(this.form.value);
        await this.toast('Proveedor guardado', 'success');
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

  async confirmarEliminar(p: Proveedor) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar proveedor',
      message: `¿Eliminar a "${p.nombre}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            await this.proveedorSvc.delete(p.id);
            await this.toast('Proveedor eliminado', 'warning');
            await this.cargar();
          },
        },
      ],
    });
    await alert.present();
  }

  llamar(p: Proveedor) {
    window.open(`tel:${p.telefono}`, '_system');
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
