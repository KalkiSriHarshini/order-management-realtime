package com.orderms.dto;

import com.orderms.model.Order;
import java.time.Instant;

public class OrderResponse {
    private String orderId;
    private String customerName;
    private Double orderAmount;
    private Instant orderDate;
    private String invoiceFileUrl;

    public OrderResponse() {}

    public OrderResponse(Order order) {
        this.orderId = order.getOrderId();
        this.customerName = order.getCustomerName();
        this.orderAmount = order.getOrderAmount();
        this.orderDate = order.getOrderDate();
        this.invoiceFileUrl = order.getInvoiceFileUrl();
    }

    public String getOrderId() {
        return orderId;
    }

    public void setOrderId(String orderId) {
        this.orderId = orderId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public Double getOrderAmount() {
        return orderAmount;
    }

    public void setOrderAmount(Double orderAmount) {
        this.orderAmount = orderAmount;
    }

    public Instant getOrderDate() {
        return orderDate;
    }

    public void setOrderDate(Instant orderDate) {
        this.orderDate = orderDate;
    }

    public String getInvoiceFileUrl() {
        return invoiceFileUrl;
    }

    public void setInvoiceFileUrl(String invoiceFileUrl) {
        this.invoiceFileUrl = invoiceFileUrl;
    }
}