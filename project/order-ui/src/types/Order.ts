export interface Order {
  orderId: string;
  customerName: string;
  orderAmount: number;
  orderDate: string;
  invoiceFileUrl?: string;
}

export interface CreateOrderRequest {
  customerName: string;
  orderAmount: number;
  invoiceFile?: File;
}