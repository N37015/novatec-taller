export type ServiceCategory =
  | 'celular'
  | 'computadora'
  | 'control'
  | 'soldadura'
  | 'mantenimiento';

export type OrderStatus = 'por_confirmar' | 'recibido' | 'listo' | 'entregado';

export interface RepairOrder {
  id: number;
  folio: string;
  customer_name: string;
  customer_phone: string;
  device_category: ServiceCategory;
  device_model: string;
  technical_note: string;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: ServiceCategory;
  description: string;
  before_image_url: string;
  after_image_url: string;
  created_at: string;
}