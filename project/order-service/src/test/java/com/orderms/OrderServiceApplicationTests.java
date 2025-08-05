package com.orderms;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@TestPropertySource(properties = {
    "aws.dynamodb.table-name=test-orders",
    "aws.s3.bucket-name=test-bucket",
    "aws.sns.topic-arn=test-topic"
})
class OrderServiceApplicationTests {

    @Test
    void contextLoads() {
        // Test that the Spring context loads successfully
    }
}