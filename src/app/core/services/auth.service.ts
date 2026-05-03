import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Usuario, RolUsuario } from '../interfaces';
import { StorageService } from './storage.service';

const CLAVE = 'vf_usuarios';
const SESION = 'vf_sesion';

const USUARIOS_DEFAULT: Usuario[] = [
  { id: '1', nombre: 'Administrador', usuario: 'admin', password: 'admin123', rol: 'admin' },
  { id: '2', nombre: 'Vendedor', usuario: 'vendedor', password: 'ventas123', rol: 'vendedor' },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private usuarioActual = new BehaviorSubject<Usuario | null>(null);
  usuario$ = this.usuarioActual.asObservable();

  constructor(private storage: StorageService) {}

  async init(): Promise<void> {
    const usuarios = await this.storage.get<Usuario[]>(CLAVE);
    const formatoAntiguo = usuarios && usuarios.some((u: any) => u.pin !== undefined);
    if (!usuarios || usuarios.length === 0 || formatoAntiguo) {
      await this.storage.set(CLAVE, USUARIOS_DEFAULT);
      await this.storage.remove(SESION);
    }
    const sesion = await this.storage.get<Usuario>(SESION);
    if (sesion) this.usuarioActual.next(sesion);
  }

  async login(usuario: string, password: string): Promise<Usuario | null> {
    const usuarios = await this.storage.get<Usuario[]>(CLAVE) ?? [];
    const encontrado = usuarios.find(u => u.usuario === usuario && u.password === password);
    if (encontrado) {
      this.usuarioActual.next(encontrado);
      await this.storage.set(SESION, encontrado);
    }
    return encontrado ?? null;
  }

  async logout(): Promise<void> {
    this.usuarioActual.next(null);
    await this.storage.remove(SESION);
  }

  getUsuario(): Usuario | null {
    return this.usuarioActual.value;
  }

  esAdmin(): boolean {
    return this.usuarioActual.value?.rol === 'admin';
  }

  estaAutenticado(): boolean {
    return !!this.usuarioActual.value;
  }

  getRol(): RolUsuario | null {
    return this.usuarioActual.value?.rol ?? null;
  }
}
