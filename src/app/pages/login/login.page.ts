import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage {
  usuario = '';
  password = '';
  mostrarPassword = false;
  error = false;
  cargando = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  ionViewWillEnter() {
    this.limpiar();
    if (this.auth.estaAutenticado()) {
      this.router.navigate(['/dashboard'], { replaceUrl: true });
    }
  }

  limpiar() {
    this.usuario = '';
    this.password = '';
    this.error = false;
    this.cargando = false;
  }

  async intentarLogin() {
    if (!this.usuario.trim() || !this.password.trim()) {
      this.error = true;
      return;
    }
    this.cargando = true;
    const u = await this.auth.login(this.usuario.trim(), this.password);
    this.cargando = false;
    if (u) {
      const toast = await this.toastCtrl.create({
        message: `Bienvenido, ${u.nombre}`,
        duration: 1500,
        color: 'success',
        position: 'top',
      });
      await toast.present();
      this.router.navigate(['/dashboard'], { replaceUrl: true });
    } else {
      this.error = true;
    }
  }

  rellenarDemo(usr: string, pwd: string) {
    this.usuario = usr;
    this.password = pwd;
    this.error = false;
  }
}
