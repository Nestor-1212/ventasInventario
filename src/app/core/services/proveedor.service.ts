import { Injectable } from '@angular/core';
import { Proveedor } from '../interfaces';
import { StorageService } from './storage.service';

const CLAVE = 'vf_proveedores';

@Injectable({ providedIn: 'root' })
export class ProveedorService {
  constructor(private storage: StorageService) {}

  private generarId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 5);
  }

  async getAll(): Promise<Proveedor[]> {
    return await this.storage.get<Proveedor[]>(CLAVE) ?? [];
  }

  async getById(id: string): Promise<Proveedor | null> {
    const lista = await this.getAll();
    return lista.find(p => p.id === id) ?? null;
  }

  async save(data: Omit<Proveedor, 'id' | 'fechaCreacion'>): Promise<Proveedor> {
    const lista = await this.getAll();
    const nuevo: Proveedor = {
      ...data,
      id: this.generarId(),
      fechaCreacion: new Date().toISOString(),
    };
    await this.storage.set(CLAVE, [...lista, nuevo]);
    return nuevo;
  }

  async update(id: string, data: Partial<Proveedor>): Promise<Proveedor | null> {
    const lista = await this.getAll();
    const idx = lista.findIndex(p => p.id === id);
    if (idx === -1) return null;
    lista[idx] = { ...lista[idx], ...data };
    await this.storage.set(CLAVE, lista);
    return lista[idx];
  }

  async delete(id: string): Promise<boolean> {
    const lista = await this.getAll();
    const nueva = lista.filter(p => p.id !== id);
    if (nueva.length === lista.length) return false;
    await this.storage.set(CLAVE, nueva);
    return true;
  }
}
