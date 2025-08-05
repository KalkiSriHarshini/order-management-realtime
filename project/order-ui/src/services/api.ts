import axios from 'axios';
import { Order, CreateOrderRequest } from '../types/Order';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const orderApi = {
  // Create a new order
  createOrder: async (orderData: CreateOrderRequest): Promise<Order> => {
    const formData = new FormData();
    formData.append('customerName', orderData.customerName);
    formData.append('orderAmount', orderData.orderAmount.toString());
    
    if (orderData.invoiceFile) {
      formData.append('invoiceFile', orderData.invoiceFile);
    }

    const response = await api.post<Order>('/orders', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },

  // Get all orders
  getAllOrders: async (): Promise<Order[]> => {
    const response = await api.get<Order[]>('/orders');
    return response.data;
  },

  // Get order by ID
  getOrderById: async (orderId: string): Promise<Order> => {
    const response = await api.get<Order>(`/orders/${orderId}`);
    return response.data;
  },
};

export default api;