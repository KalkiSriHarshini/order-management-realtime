#!/bin/bash

# AWS Setup Script for Order Management System
set -e

echo "🚀 Setting up AWS resources for Order Management System..."

# Configuration
AWS_REGION=${AWS_REGION:-us-east-1}
TABLE_NAME=${DYNAMODB_TABLE_NAME:-orders}
BUCKET_NAME=${S3_BUCKET_NAME:-order-invoices-bucket-$(date +%s)}
TOPIC_NAME=${SNS_TOPIC_NAME:-order-notifications}

echo "📍 Using AWS Region: $AWS_REGION"
echo "📊 DynamoDB Table: $TABLE_NAME"
echo "🪣 S3 Bucket: $BUCKET_NAME"
echo "📢 SNS Topic: $TOPIC_NAME"

# Create DynamoDB table
echo "Creating DynamoDB table..."
aws dynamodb create-table \
    --table-name $TABLE_NAME \
    --attribute-definitions \
        AttributeName=orderId,AttributeType=S \
    --key-schema \
        AttributeName=orderId,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST \
    --region $AWS_REGION

echo "✅ DynamoDB table created successfully"

# Create S3 bucket
echo "Creating S3 bucket..."
if [ "$AWS_REGION" = "us-east-1" ]; then
    aws s3 mb s3://$BUCKET_NAME --region $AWS_REGION
else
    aws s3 mb s3://$BUCKET_NAME --region $AWS_REGION --create-bucket-configuration LocationConstraint=$AWS_REGION
fi

# Configure S3 bucket CORS
echo "Configuring S3 bucket CORS..."
cat > /tmp/cors.json << EOF
{
    "CORSRules": [
        {
            "AllowedHeaders": ["*"],
            "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
            "AllowedOrigins": ["*"],
            "ExposeHeaders": []
        }
    ]
}
EOF

aws s3api put-bucket-cors \
    --bucket $BUCKET_NAME \
    --cors-configuration file:///tmp/cors.json

echo "✅ S3 bucket created and configured successfully"

# Create SNS topic
echo "Creating SNS topic..."
TOPIC_ARN=$(aws sns create-topic --name $TOPIC_NAME --region $AWS_REGION --query 'TopicArn' --output text)

echo "✅ SNS topic created successfully"
echo "📢 Topic ARN: $TOPIC_ARN"

# Create IAM role for the application
echo "Creating IAM role..."
cat > /tmp/trust-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "Service": "ec2.amazonaws.com"
            },
            "Action": "sts:AssumeRole"
        }
    ]
}
EOF

aws iam create-role \
    --role-name OrderManagementRole \
    --assume-role-policy-document file:///tmp/trust-policy.json

# Create and attach policy
cat > /tmp/app-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "dynamodb:GetItem",
                "dynamodb:PutItem",
                "dynamodb:Query",
                "dynamodb:Scan",
                "dynamodb:UpdateItem",
                "dynamodb:DeleteItem"
            ],
            "Resource": "arn:aws:dynamodb:$AWS_REGION:*:table/$TABLE_NAME"
        },
        {
            "Effect": "Allow",
            "Action": [
                "s3:GetObject",
                "s3:PutObject",
                "s3:DeleteObject"
            ],
            "Resource": "arn:aws:s3:::$BUCKET_NAME/*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "sns:Publish"
            ],
            "Resource": "$TOPIC_ARN"
        }
    ]
}
EOF

aws iam create-policy \
    --policy-name OrderManagementPolicy \
    --policy-document file:///tmp/app-policy.json

aws iam attach-role-policy \
    --role-name OrderManagementRole \
    --policy-arn arn:aws:iam::$(aws sts get-caller-identity --query Account --output text):policy/OrderManagementPolicy

echo "✅ IAM role and policy created successfully"

# Output environment variables
echo ""
echo "🎉 AWS setup completed successfully!"
echo ""
echo "Environment variables for your application:"
echo "export AWS_REGION=$AWS_REGION"
echo "export DYNAMODB_TABLE_NAME=$TABLE_NAME"
echo "export S3_BUCKET_NAME=$BUCKET_NAME"
echo "export SNS_TOPIC_ARN=$TOPIC_ARN"
echo ""
echo "📧 To receive email notifications, subscribe to the SNS topic:"
echo "aws sns subscribe --topic-arn $TOPIC_ARN --protocol email --notification-endpoint your-email@example.com"
echo ""
echo "🔧 Don't forget to configure your AWS credentials:"
echo "aws configure"

# Clean up temporary files
rm -f /tmp/cors.json /tmp/trust-policy.json /tmp/app-policy.json

echo "✨ Setup complete!"