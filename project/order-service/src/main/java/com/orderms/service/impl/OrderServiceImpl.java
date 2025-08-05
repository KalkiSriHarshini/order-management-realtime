package com.orderms.service.impl;

import com.orderms.model.Order;
import com.orderms.service.OrderService;
import com.orderms.service.S3Service;
import com.orderms.service.SnsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.enhanced.dynamodb.DynamoDbEnhancedClient;
import software.amazon.awssdk.enhanced.dynamodb.DynamoDbTable;
import software.amazon.awssdk.enhanced.dynamodb.TableSchema;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class OrderServiceImpl implements OrderService {

    private static final Logger logger = LoggerFactory.getLogger(OrderServiceImpl.class);

    private final DynamoDbTable<Order> orderTable;
    private final S3Service s3Service;
    private final SnsService snsService;

    @Autowired
    public OrderServiceImpl(DynamoDbEnhancedClient dynamoDbEnhancedClient,
                           S3Service s3Service,
                           SnsService snsService,
                           @Value("${aws.dynamodb.table-name:orders}") String tableName) {
        this.orderTable = dynamoDbEnhancedClient.table(tableName, TableSchema.fromBean(Order.class));
        this.s3Service = s3Service;
        this.snsService = snsService;
    }

    @Override
    public Order createOrder(String customerName, Double orderAmount, MultipartFile invoiceFile) {
        logger.info("Creating order for customer: {}", customerName);
        
        Order order = new Order(customerName, orderAmount);
        
        try {
            // Upload invoice to S3 if provided
            if (invoiceFile != null && !invoiceFile.isEmpty()) {
                String invoiceUrl = s3Service.uploadFile(invoiceFile, "invoices/" + order.getOrderId() + ".pdf");
                order.setInvoiceFileUrl(invoiceUrl);
                logger.info("Invoice uploaded to S3: {}", invoiceUrl);
            }
            
            // Save order to DynamoDB
            orderTable.putItem(order);
            logger.info("Order saved to DynamoDB: {}", order.getOrderId());
            
            // Send SNS notification
            snsService.publishOrderCreatedNotification(order);
            logger.info("SNS notification sent for order: {}", order.getOrderId());
            
            return order;
            
        } catch (Exception e) {
            logger.error("Error creating order: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to create order", e);
        }
    }

    @Override
    public Optional<Order> getOrderById(String orderId) {
        logger.info("Fetching order by ID: {}", orderId);
        
        try {
            Order order = orderTable.getItem(r -> r.key(k -> k.partitionValue(orderId)));
            return Optional.ofNullable(order);
        } catch (Exception e) {
            logger.error("Error fetching order {}: {}", orderId, e.getMessage(), e);
            return Optional.empty();
        }
    }

    @Override
    public List<Order> getAllOrders() {
        logger.info("Fetching all orders");
        
        try {
            return orderTable.scan().items().stream().collect(Collectors.toList());
        } catch (Exception e) {
            logger.error("Error fetching all orders: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to fetch orders", e);
        }
    }
}