import { Injectable } from '@angular/core';
import { Venta, ItemVenta } from '../interfaces';
import { StorageService } from './storage.service';
import { ProductoService } from './producto.service';

const CLAVE = 'vf_ventas';

@Injectable({ providedIn: 'root' })
export class VentaService {
  constructor(
    private storage: StorageService,
    private productoSvc: ProductoService
  ) {}

  private generarId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 5);
  }

  async getAll(): Promise<Venta[]> {
    return await this.storage.get<Venta[]>(CLAVE) ?? [];
  }

  async getById(id: string): Promise<Venta | null> {
    const lista = await this.getAll();
    return lista.find(v => v.id === id) ?? null;
  }

  async getByCliente(clienteId: string): Promise<Venta[]> {
    const lista = await this.getAll();
    return lista.filter(v => v.clienteId === clienteId);
  }

  async save(data: Omit<Venta, 'id' | 'fechaVenta' | 'saldoPendiente' | 'estado'>): Promise<Venta> {
    const lista = await this.getAll();
    const saldoPendiente = data.total - data.montoAbonado;
    const estado = saldoPendiente <= 0 ? 'pagada' : data.montoAbonado > 0 ? 'parcial' : 'pendiente';

    const nueva: Venta = {
      ...data,
      id: this.generarId(),
      saldoPendiente,
      estado,
      fechaVenta: new Date().toISOString(),
    };

    // Descontar stock
    for (const item of data.items) {
      const producto = await this.productoSvc.getById(item.productoId);
      if (producto) {
        const vIdx = producto.variantes.findIndex(v => v.id === item.varianteId);
        if (vIdx !== -1) {
          producto.variantes[vIdx].cantidad = Math.max(0, producto.variantes[vIdx].cantidad - item.cantidad);
          if (producto.variantes[vIdx].cantidad === 0) {
            producto.variantes[vIdx].estado = 'vendido';
          }
          await this.productoSvc.update(item.productoId, { variantes: producto.variantes });
        }
      }
    }

    await this.storage.set(CLAVE, [...lista, nueva]);
    return nueva;
  }

  async actualizarPago(ventaId: string, montoNuevo: number): Promise<Venta | null> {
    const lista = await this.getAll();
    const idx = lista.findIndex(v => v.id === ventaId);
    if (idx === -1) return null;

    lista[idx].montoAbonado += montoNuevo;
    lista[idx].saldoPendiente = lista[idx].total - lista[idx].montoAbonado;
    if (lista[idx].saldoPendiente <= 0) {
      lista[idx].estado = 'pagada';
    } else if (lista[idx].montoAbonado > 0) {
      lista[idx].estado = 'parcial';
    }
    await this.storage.set(CLAVE, lista);
    return lista[idx];
  }

  async delete(id: string): Promise<boolean> {
    const lista = await this.getAll();
    const nueva = lista.filter(v => v.id !== id);
    if (nueva.length === lista.length) return false;
    await this.storage.set(CLAVE, nueva);
    return true;
  }

  async getVentasHoy(): Promise<Venta[]> {
    const lista = await this.getAll();
    const hoy = new Date().toDateString();
    return lista.filter(v => new Date(v.fechaVenta).toDateString() === hoy);
  }

  async getVencidas(): Promise<Venta[]> {
    const lista = await this.getAll();
    const hoy = new Date();
    return lista.filter(v => {
      if (v.estado === 'pagada' || !v.fechaLimitePago) return false;
      return new Date(v.fechaLimitePago) < hoy;
    });
  }

  async getTotalDeuda(): Promise<number> {
    const lista = await this.getAll();
    return lista.reduce((acc, v) => acc + (v.saldoPendiente > 0 ? v.saldoPendiente : 0), 0);
  }
}
