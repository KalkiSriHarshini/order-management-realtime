package com.orderms.service;

import com.orderms.model.Order;

public interface SnsService {
    void publishOrderCreatedNotification(Order order);
}