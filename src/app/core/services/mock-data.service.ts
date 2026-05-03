import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { Producto, Cliente, Venta, Pago, Proveedor } from '../interfaces';

@Injectable({ providedIn: 'root' })
export class MockDataService {
  constructor(private storage: StorageService) {}

  async inicializar(): Promise<void> {
    const inicializado = await this.storage.get<boolean>('vf_mock_done');
    if (inicializado) return;

    const proveedores: Proveedor[] = [
      { id: 'p1', nombre: 'Distribuidora Nike Panamá', telefono: '6600-1111', productos: 'Zapatillas, Ropa deportiva', fechaCreacion: new Date().toISOString() },
      { id: 'p2', nombre: 'Moda Express', telefono: '6600-2222', productos: 'Gorras, Medias, Accesorios', fechaCreacion: new Date().toISOString() },
    ];

    const productos: Producto[] = [
      {
        id: 'prod1', nombre: 'Nike Air Max 270', tipo: 'zapatillas', marca: 'Nike',
        descripcion: 'Zapatilla deportiva premium', precioCosto: 55, precioVenta: 95,
        proveedorId: 'p1', stockMinimo: 2, fechaCreacion: new Date().toISOString(),
        variantes: [
          { id: 'v1', sku: 'NAM-BN40-1001', color: 'Negro', talla: '40', cantidad: 3, estado: 'disponible' },
          { id: 'v2', sku: 'NAM-BN42-1002', color: 'Negro', talla: '42', cantidad: 1, estado: 'disponible' },
          { id: 'v3', sku: 'NAM-BL41-1003', color: 'Blanco', talla: '41', cantidad: 0, estado: 'vendido' },
        ],
      },
      {
        id: 'prod2', nombre: 'Camiseta Polo Classic', tipo: 'ropa', marca: 'Lacoste',
        descripcion: 'Polo de algodón premium', precioCosto: 18, precioVenta: 35,
        proveedorId: 'p2', stockMinimo: 3, fechaCreacion: new Date().toISOString(),
        variantes: [
          { id: 'v4', sku: 'POL-AZM-2001', color: 'Azul', talla: 'M', cantidad: 5, estado: 'disponible' },
          { id: 'v5', sku: 'POL-ROR-2002', color: 'Rojo', talla: 'L', cantidad: 2, estado: 'disponible' },
          { id: 'v6', sku: 'POL-BLS-2003', color: 'Blanco', talla: 'S', cantidad: 0, estado: 'vendido' },
        ],
      },
      {
        id: 'prod3', nombre: 'Gorra New Era 59Fifty', tipo: 'gorras', marca: 'New Era',
        descripcion: 'Gorra snapback ajustable', precioCosto: 12, precioVenta: 25,
        proveedorId: 'p2', stockMinimo: 2, fechaCreacion: new Date().toISOString(),
        variantes: [
          { id: 'v7', sku: 'GOR-NE-3001', color: 'Negro', talla: 'Única', cantidad: 6, estado: 'disponible' },
          { id: 'v8', sku: 'GOR-AZ-3002', color: 'Azul marino', talla: 'Única', cantidad: 4, estado: 'disponible' },
        ],
      },
      {
        id: 'prod4', nombre: 'Medias Deportivas Pack x3', tipo: 'medias', marca: 'Adidas',
        descripcion: 'Pack de 3 pares de medias deportivas', precioCosto: 5, precioVenta: 10,
        proveedorId: 'p2', stockMinimo: 5, fechaCreacion: new Date().toISOString(),
        variantes: [
          { id: 'v9', sku: 'MED-BL-4001', color: 'Blanco', talla: 'Única', cantidad: 10, estado: 'disponible' },
          { id: 'v10', sku: 'MED-NE-4002', color: 'Negro', talla: 'Única', cantidad: 1, estado: 'disponible' },
        ],
      },
    ];

    const clientes: Cliente[] = [
      { id: 'c1', nombre: 'María García', telefono: '507-6501-1234', direccion: 'Calle 50, Panamá', notas: 'Cliente frecuente', fechaCreacion: new Date().toISOString(), limiteDias: 15 },
      { id: 'c2', nombre: 'Juan Pérez', telefono: '507-6502-5678', fechaCreacion: new Date().toISOString(), limiteDias: 30 },
      { id: 'c3', nombre: 'Ana Rodríguez', telefono: '507-6503-9012', direccion: 'Bella Vista, Panamá', fechaCreacion: new Date().toISOString(), limiteDias: 7 },
    ];

    const hace20Dias = new Date();
    hace20Dias.setDate(hace20Dias.getDate() - 20);
    const hace5Dias = new Date();
    hace5Dias.setDate(hace5Dias.getDate() - 5);
    const limite10Dias = new Date();
    limite10Dias.setDate(limite10Dias.getDate() - 10);
    const limite5Dias = new Date();
    limite5Dias.setDate(limite5Dias.getDate() + 5);

    const ventas: Venta[] = [
      {
        id: 'ven1', clienteId: 'c1', clienteNombre: 'María García',
        items: [{ productoId: 'prod1', productoNombre: 'Nike Air Max 270', varianteId: 'v3', varianteSku: 'NAM-BL41-1003', varianteDescripcion: 'Blanco / Talla 41', precioVenta: 95, cantidad: 1 }],
        total: 95, montoAbonado: 50, saldoPendiente: 45, estado: 'parcial',
        fechaVenta: hace20Dias.toISOString(), fechaLimitePago: limite10Dias.toISOString(),
      },
      {
        id: 'ven2', clienteId: 'c2', clienteNombre: 'Juan Pérez',
        items: [
          { productoId: 'prod2', productoNombre: 'Camiseta Polo Classic', varianteId: 'v6', varianteSku: 'POL-BLS-2003', varianteDescripcion: 'Blanco / S', precioVenta: 35, cantidad: 1 },
          { productoId: 'prod3', productoNombre: 'Gorra New Era 59Fifty', varianteId: 'v7', varianteSku: 'GOR-NE-3001', varianteDescripcion: 'Negro / Única', precioVenta: 25, cantidad: 1 },
        ],
        total: 60, montoAbonado: 60, saldoPendiente: 0, estado: 'pagada',
        fechaVenta: hace5Dias.toISOString(),
      },
      {
        id: 'ven3', clienteId: 'c3', clienteNombre: 'Ana Rodríguez',
        items: [{ productoId: 'prod4', productoNombre: 'Medias Deportivas Pack x3', varianteId: 'v10', varianteSku: 'MED-NE-4002', varianteDescripcion: 'Negro / Única', precioVenta: 10, cantidad: 1 }],
        total: 10, montoAbonado: 0, saldoPendiente: 10, estado: 'pendiente',
        fechaVenta: new Date().toISOString(), fechaLimitePago: limite5Dias.toISOString(),
      },
    ];

    const pagos: Pago[] = [
      { id: 'pag1', clienteId: 'c1', clienteNombre: 'María García', ventaId: 'ven1', monto: 50, tipo: 'abono', fecha: hace20Dias.toISOString(), notas: 'Abono inicial' },
      { id: 'pag2', clienteId: 'c2', clienteNombre: 'Juan Pérez', ventaId: 'ven2', monto: 60, tipo: 'pago_total', fecha: hace5Dias.toISOString() },
    ];

    await this.storage.set('vf_proveedores', proveedores);
    await this.storage.set('vf_productos', productos);
    await this.storage.set('vf_clientes', clientes);
    await this.storage.set('vf_ventas', ventas);
    await this.storage.set('vf_pagos', pagos);
    await this.storage.set('vf_mock_done', true);
  }
}
