package com.orderms.service.impl;

import com.orderms.model.Order;
import com.orderms.service.SnsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.sns.SnsClient;
import software.amazon.awssdk.services.sns.model.PublishRequest;

@Service
public class SnsServiceImpl implements SnsService {

    private static final Logger logger = LoggerFactory.getLogger(SnsServiceImpl.class);

    private final SnsClient snsClient;
    private final String topicArn;

    @Autowired
    public SnsServiceImpl(SnsClient snsClient, 
                         @Value("${aws.sns.topic-arn}") String topicArn) {
        this.snsClient = snsClient;
        this.topicArn = topicArn;
    }

    @Override
    public void publishOrderCreatedNotification(Order order) {
        logger.info("Publishing SNS notification for order: {}", order.getOrderId());
        
        try {
            String message = String.format(
                "New Order Created!\n\n" +
                "Order ID: %s\n" +
                "Customer: %s\n" +
                "Amount: $%.2f\n" +
                "Date: %s\n" +
                "Invoice: %s",
                order.getOrderId(),
                order.getCustomerName(),
                order.getOrderAmount(),
                order.getOrderDate(),
                order.getInvoiceFileUrl() != null ? order.getInvoiceFileUrl() : "Not provided"
            );

            String subject = String.format("New Order #%s - %s", 
                order.getOrderId().substring(0, 8), 
                order.getCustomerName());

            PublishRequest publishRequest = PublishRequest.builder()
                    .topicArn(topicArn)
                    .message(message)
                    .subject(subject)
                    .build();

            snsClient.publish(publishRequest);
            logger.info("SNS notification published successfully for order: {}", order.getOrderId());
            
        } catch (Exception e) {
            logger.error("Error publishing SNS notification for order {}: {}", 
                order.getOrderId(), e.getMessage(), e);
            // Don't throw exception to avoid failing the order creation
        }
    }
}