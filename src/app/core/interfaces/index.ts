export type TipoProducto = 'ropa' | 'zapatillas' | 'gorras' | 'medias' | 'otro';
export type EstadoVariante = 'disponible' | 'vendido' | 'reservado';
export type EstadoVenta = 'pendiente' | 'parcial' | 'pagada';
export type TipoPago = 'abono' | 'pago_total';
export type RolUsuario = 'admin' | 'vendedor';

export interface Variante {
  id: string;
  sku: string;
  color: string;
  talla: string;
  cantidad: number;
  estado: EstadoVariante;
}

export interface Producto {
  id: string;
  nombre: string;
  tipo: TipoProducto;
  marca: string;
  descripcion: string;
  precioCosto: number;
  precioVenta: number;
  variantes: Variante[];
  proveedorId?: string;
  stockMinimo: number;
  fechaCreacion: string;
}

export interface Cliente {
  id: string;
  nombre: string;
  telefono: string;
  direccion?: string;
  notas?: string;
  fechaCreacion: string;
  limiteDias?: number;
}

export interface ItemVenta {
  productoId: string;
  productoNombre: string;
  varianteId: string;
  varianteSku: string;
  varianteDescripcion: string;
  precioVenta: number;
  cantidad: number;
}

export interface Venta {
  id: string;
  clienteId: string;
  clienteNombre: string;
  items: ItemVenta[];
  total: number;
  montoAbonado: number;
  saldoPendiente: number;
  estado: EstadoVenta;
  fechaVenta: string;
  fechaLimitePago?: string;
  notas?: string;
}

export interface Pago {
  id: string;
  clienteId: string;
  clienteNombre: string;
  ventaId: string;
  monto: number;
  tipo: TipoPago;
  fecha: string;
  notas?: string;
}

export interface Proveedor {
  id: string;
  nombre: string;
  telefono: string;
  productos: string;
  notas?: string;
  fechaCreacion: string;
}

export interface Usuario {
  id: string;
  nombre: string;
  usuario: string;
  password: string;
  rol: RolUsuario;
}

export interface KpiDashboard {
  ventasHoy: number;
  montoVentasHoy: number;
  deudaTotal: number;
  productosStockBajo: number;
  clientesConDeudaVencida: number;
}
