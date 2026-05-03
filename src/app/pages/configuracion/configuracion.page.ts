import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';
import { StorageService } from '../../core/services/storage.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { Usuario } from '../../core/interfaces';

@Component({
  selector: 'app-configuracion',
  templateUrl: './configuracion.page.html',
  styleUrls: ['./configuracion.page.scss'],
  standalone: false,
})
export class ConfiguracionPage {
  usuarioNombre = '';
  usuarioLetra = '';
  rolLabel = '';
  esAdmin = false;
  modoOscuro = false;
  mostrarCambioPassword = false;
  usuarios: Usuario[] = [];
  passwordUsuarioId = '';
  nuevaPassword = '';

  constructor(
    private auth: AuthService,
    private storage: StorageService,
    private mockSvc: MockDataService,
    private router: Router,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  async ionViewWillEnter() {
    const u = this.auth.getUsuario();
    this.usuarioNombre = u?.nombre ?? '';
    this.usuarioLetra = u?.nombre?.charAt(0).toUpperCase() ?? '?';
    this.rolLabel = u?.rol === 'admin' ? 'Administrador' : 'Vendedor';
    this.esAdmin = this.auth.esAdmin();
    this.modoOscuro = document.body.classList.contains('dark-mode');
  }

  toggleModoOscuro() {
    document.body.classList.toggle('dark-mode', this.modoOscuro);
    localStorage.setItem('vf_dark_mode', this.modoOscuro ? '1' : '0');
  }

  async cerrarSesion() {
    await this.auth.logout();
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  async cambiarPassword() {
    const lista = await this.storage.get<Usuario[]>('vf_usuarios') ?? [];
    this.usuarios = lista;
    this.passwordUsuarioId = lista[0]?.id ?? '';
    this.nuevaPassword = '';
    this.mostrarCambioPassword = true;
  }

  async guardarPassword() {
    if (!this.nuevaPassword || this.nuevaPassword.length < 4) {
      await this.toast('La contraseña debe tener al menos 4 caracteres', 'warning');
      return;
    }
    const lista = await this.storage.get<Usuario[]>('vf_usuarios') ?? [];
    const idx = lista.findIndex(u => u.id === this.passwordUsuarioId);
    if (idx !== -1) {
      lista[idx].password = this.nuevaPassword;
      await this.storage.set('vf_usuarios', lista);
      await this.toast('Contraseña actualizada', 'success');
      this.mostrarCambioPassword = false;
    }
  }

  async reiniciarDatos() {
    const alert = await this.alertCtrl.create({
      header: '¿Reiniciar datos demo?',
      message: 'Esto eliminará todos los datos actuales y restaurará los datos de demostración.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Reiniciar',
          role: 'destructive',
          handler: async () => {
            await this.storage.remove('vf_mock_done');
            await this.storage.remove('vf_productos');
            await this.storage.remove('vf_clientes');
            await this.storage.remove('vf_ventas');
            await this.storage.remove('vf_pagos');
            await this.storage.remove('vf_proveedores');
            await this.mockSvc.inicializar();
            await this.toast('Datos reiniciados', 'success');
          },
        },
      ],
    });
    await alert.present();
  }

  private async toast(msg: string, color: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 2000, color, position: 'top' });
    await t.present();
  }
}
