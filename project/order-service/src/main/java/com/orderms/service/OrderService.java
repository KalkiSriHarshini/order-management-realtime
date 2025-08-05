package com.orderms.service;

import com.orderms.model.Order;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

public interface OrderService {
    Order createOrder(String customerName, Double orderAmount, MultipartFile invoiceFile);
    Optional<Order> getOrderById(String orderId);
    List<Order> getAllOrders();
}