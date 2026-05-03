import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  usuarioNombre = '';
  rolLabel = '';
  esAdmin = false;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.auth.usuario$.subscribe(u => {
      this.usuarioNombre = u?.nombre ?? '';
      this.esAdmin = u?.rol === 'admin';
      this.rolLabel = u?.rol === 'admin' ? 'Administrador' : 'Vendedor';
    });
  }

  async cerrarSesion() {
    await this.auth.logout();
    this.router.navigate(['/login']);
  }
}
