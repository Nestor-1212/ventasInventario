import { Injectable } from '@angular/core';
import { Cliente } from '../interfaces';
import { StorageService } from './storage.service';

const CLAVE = 'vf_clientes';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  constructor(private storage: StorageService) {}

  private generarId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 5);
  }

  async getAll(): Promise<Cliente[]> {
    return await this.storage.get<Cliente[]>(CLAVE) ?? [];
  }

  async getById(id: string): Promise<Cliente | null> {
    const lista = await this.getAll();
    return lista.find(c => c.id === id) ?? null;
  }

  async save(data: Omit<Cliente, 'id' | 'fechaCreacion'>): Promise<Cliente> {
    const lista = await this.getAll();
    const nuevo: Cliente = {
      ...data,
      id: this.generarId(),
      fechaCreacion: new Date().toISOString(),
    };
    await this.storage.set(CLAVE, [...lista, nuevo]);
    return nuevo;
  }

  async update(id: string, data: Partial<Cliente>): Promise<Cliente | null> {
    const lista = await this.getAll();
    const idx = lista.findIndex(c => c.id === id);
    if (idx === -1) return null;
    lista[idx] = { ...lista[idx], ...data };
    await this.storage.set(CLAVE, lista);
    return lista[idx];
  }

  async delete(id: string): Promise<boolean> {
    const lista = await this.getAll();
    const nueva = lista.filter(c => c.id !== id);
    if (nueva.length === lista.length) return false;
    await this.storage.set(CLAVE, nueva);
    return true;
  }

  async buscar(termino: string): Promise<Cliente[]> {
    const lista = await this.getAll();
    const t = termino.toLowerCase();
    return lista.filter(c =>
      c.nombre.toLowerCase().includes(t) || c.telefono.includes(t)
    );
  }
}
