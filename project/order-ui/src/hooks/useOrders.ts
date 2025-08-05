import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderApi } from '../services/api';
import { CreateOrderRequest } from '../types/Order';
import toast from 'react-hot-toast';

export const useOrders = () => {
  return useQuery({
    queryKey: ['orders'],
    queryFn: orderApi.getAllOrders,
    staleTime: 30000, // 30 seconds
  });
};

export const useOrder = (orderId: string) => {
  return useQuery({
    queryKey: ['orders', orderId],
    queryFn: () => orderApi.getOrderById(orderId),
    enabled: !!orderId,
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderData: CreateOrderRequest) => orderApi.createOrder(orderData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success(`Order ${data.orderId.substring(0, 8)}... created successfully!`);
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to create order';
      toast.error(message);
    },
  });
};