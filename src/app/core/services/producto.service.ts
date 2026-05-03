import { Injectable } from '@angular/core';
import { Producto, Variante } from '../interfaces';
import { StorageService } from './storage.service';

const CLAVE = 'vf_productos';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  constructor(private storage: StorageService) {}

  private generarId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 5);
  }

  private generarSku(nombre: string, color: string, talla: string): string {
    const base = nombre.substring(0, 3).toUpperCase();
    const c = color.substring(0, 2).toUpperCase();
    const t = talla.substring(0, 2).toUpperCase();
    const rand = Math.floor(Math.random() * 9000 + 1000);
    return `${base}-${c}${t}-${rand}`;
  }

  async getAll(): Promise<Producto[]> {
    return await this.storage.get<Producto[]>(CLAVE) ?? [];
  }

  async getById(id: string): Promise<Producto | null> {
    const lista = await this.getAll();
    return lista.find(p => p.id === id) ?? null;
  }

  async save(data: Omit<Producto, 'id' | 'fechaCreacion'>): Promise<Producto> {
    const lista = await this.getAll();
    const variantes = data.variantes.map(v => ({
      ...v,
      id: this.generarId(),
      sku: v.sku || this.generarSku(data.nombre, v.color, v.talla),
    }));
    const nuevo: Producto = {
      ...data,
      variantes,
      id: this.generarId(),
      fechaCreacion: new Date().toISOString(),
    };
    await this.storage.set(CLAVE, [...lista, nuevo]);
    return nuevo;
  }

  async update(id: string, data: Partial<Producto>): Promise<Producto | null> {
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

  async addVariante(productoId: string, variante: Omit<Variante, 'id' | 'sku'>): Promise<Variante | null> {
    const producto = await this.getById(productoId);
    if (!producto) return null;
    const nueva: Variante = {
      ...variante,
      id: this.generarId(),
      sku: this.generarSku(producto.nombre, variante.color, variante.talla),
    };
    producto.variantes.push(nueva);
    await this.update(productoId, { variantes: producto.variantes });
    return nueva;
  }

  async updateVariante(productoId: string, varianteId: string, data: Partial<Variante>): Promise<boolean> {
    const producto = await this.getById(productoId);
    if (!producto) return false;
    const idx = producto.variantes.findIndex(v => v.id === varianteId);
    if (idx === -1) return false;
    producto.variantes[idx] = { ...producto.variantes[idx], ...data };
    await this.update(productoId, { variantes: producto.variantes });
    return true;
  }

  async getStockBajo(): Promise<Producto[]> {
    const lista = await this.getAll();
    return lista.filter(p =>
      p.variantes.some(v => v.cantidad <= p.stockMinimo && v.estado === 'disponible')
    );
  }
}
