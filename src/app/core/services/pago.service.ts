import { Injectable } from '@angular/core';
import { Pago } from '../interfaces';
import { StorageService } from './storage.service';

const CLAVE = 'vf_pagos';

@Injectable({ providedIn: 'root' })
export class PagoService {
  constructor(private storage: StorageService) {}

  private generarId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 5);
  }

  async getAll(): Promise<Pago[]> {
    return await this.storage.get<Pago[]>(CLAVE) ?? [];
  }

  async getById(id: string): Promise<Pago | null> {
    const lista = await this.getAll();
    return lista.find(p => p.id === id) ?? null;
  }

  async getByCliente(clienteId: string): Promise<Pago[]> {
    const lista = await this.getAll();
    return lista.filter(p => p.clienteId === clienteId);
  }

  async getByVenta(ventaId: string): Promise<Pago[]> {
    const lista = await this.getAll();
    return lista.filter(p => p.ventaId === ventaId);
  }

  async save(data: Omit<Pago, 'id' | 'fecha'>): Promise<Pago> {
    const lista = await this.getAll();
    const nuevo: Pago = {
      ...data,
      id: this.generarId(),
      fecha: new Date().toISOString(),
    };
    await this.storage.set(CLAVE, [...lista, nuevo]);
    return nuevo;
  }

  async delete(id: string): Promise<boolean> {
    const lista = await this.getAll();
    const nueva = lista.filter(p => p.id !== id);
    if (nueva.length === lista.length) return false;
    await this.storage.set(CLAVE, nueva);
    return true;
  }
}
