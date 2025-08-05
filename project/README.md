# Real-Time Order Management System

A full-stack Order Management System built with Spring Boot, React.js, AWS services, and CI/CD pipeline.

## 🏗️ Architecture

### Backend (Spring Boot)
- **Framework**: Spring Boot 3.2
- **Database**: AWS DynamoDB
- **File Storage**: AWS S3
- **Notifications**: AWS SNS
- **Authentication**: JWT (Optional)
- **Documentation**: Swagger UI

### Frontend (React.js)
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Query
- **Routing**: React Router
- **UI Components**: Headless UI
- **Notifications**: React Hot Toast

### AWS Services
- **DynamoDB**: Order data storage
- **S3**: Invoice PDF storage
- **SNS**: Real-time notifications
- **IAM**: Access management

### CI/CD
- **GitHub Actions**: Automated build, test, and deployment
- **Docker**: Containerization
- **AWS Elastic Beanstalk**: Deployment target

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Node.js 18+
- Maven 3.8+
- AWS CLI configured
- Docker (optional)

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd order-management-system
   ```

2. **Backend Setup**
   ```bash
   cd order-service
   
   # Configure AWS credentials
   aws configure
   
   # Set environment variables
   export AWS_REGION=us-east-1
   export DYNAMODB_TABLE_NAME=orders
   export S3_BUCKET_NAME=order-invoices-bucket
   export SNS_TOPIC_ARN=arn:aws:sns:us-east-1:123456789012:order-notifications
   
   # Run the application
   mvn spring-boot:run
   ```

3. **Frontend Setup**
   ```bash
   cd order-ui
   
   # Install dependencies
   npm install
   
   # Start development server
   npm start
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080
   - Swagger UI: http://localhost:8080/swagger-ui.html

## 🔧 AWS Setup

### 1. DynamoDB Table
```bash
aws dynamodb create-table \
    --table-name orders \
    --attribute-definitions \
        AttributeName=orderId,AttributeType=S \
    --key-schema \
        AttributeName=orderId,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST \
    --region us-east-1
```

### 2. S3 Bucket
```bash
aws s3 mb s3://order-invoices-bucket --region us-east-1

# Configure CORS
aws s3api put-bucket-cors \
    --bucket order-invoices-bucket \
    --cors-configuration file://s3-cors.json
```

### 3. SNS Topic
```bash
aws sns create-topic --name order-notifications --region us-east-1

# Subscribe to email notifications
aws sns subscribe \
    --topic-arn arn:aws:sns:us-east-1:123456789012:order-notifications \
    --protocol email \
    --notification-endpoint your-email@example.com
```

### 4. IAM Role
Create an IAM role with the following policies:
- `AmazonDynamoDBFullAccess`
- `AmazonS3FullAccess`
- `AmazonSNSFullAccess`

## 📚 API Documentation

### Endpoints

#### Create Order
```http
POST /api/orders
Content-Type: multipart/form-data

{
  "customerName": "John Doe",
  "orderAmount": 299.99,
  "invoiceFile": <PDF file>
}
```

#### Get Order by ID
```http
GET /api/orders/{orderId}
```

#### List All Orders
```http
GET /api/orders
```

### Response Format
```json
{
  "orderId": "550e8400-e29b-41d4-a716-446655440000",
  "customerName": "John Doe",
  "orderAmount": 299.99,
  "orderDate": "2024-01-15T10:30:00Z",
  "invoiceFileUrl": "https://s3.amazonaws.com/order-invoices-bucket/invoices/550e8400-e29b-41d4-a716-446655440000.pdf"
}
```

## 🎨 Frontend Features

### Pages
1. **Dashboard (/)**: View all orders in a responsive table
2. **Create Order (/create)**: Form to create new orders with file upload
3. **Order Detail (/orders/:id)**: Detailed view with invoice download

### UI Features
- Responsive design for all screen sizes
- Real-time toast notifications
- Loading states and error handling
- Clean, modern interface with Tailwind CSS
- File upload with drag-and-drop support

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow
The pipeline includes:
1. **Build**: Maven build and test
2. **Test**: Unit and integration tests
3. **Security**: Dependency vulnerability scanning
4. **Deploy**: Automated deployment to AWS

### Deployment Options
- **AWS Elastic Beanstalk**: Recommended for simplicity
- **AWS ECS**: For containerized deployments
- **AWS EC2**: For custom server configurations

## 🧪 Testing

### Backend Tests
```bash
cd order-service
mvn test
```

### Frontend Tests
```bash
cd order-ui
npm test
```

### Integration Tests
```bash
mvn verify -Pintegration-tests
```

## 🔐 Security Features

### JWT Authentication (Optional)
- Secure API endpoints
- Token-based authentication
- Role-based access control

### AWS Security
- IAM roles and policies
- S3 bucket policies
- VPC security groups

## 📊 Monitoring & Analytics

### CloudWatch Integration
- Application logs
- Performance metrics
- Error tracking

### Sales Analytics
- Order volume trends
- Revenue analytics
- Customer insights

## 🚀 Deployment

### Using GitHub Actions
1. Configure AWS credentials in GitHub Secrets
2. Push to main branch
3. Automatic deployment triggered

### Manual Deployment
```bash
# Build and package
mvn clean package

# Deploy to Elastic Beanstalk
eb init
eb create production
eb deploy
```

## 🛠️ Development

### Project Structure
```
order-management-system/
├── order-service/          # Spring Boot backend
│   ├── src/main/java/
│   ├── src/test/java/
│   └── pom.xml
├── order-ui/              # React frontend
│   ├── src/
│   ├── public/
│   └── package.json
├── .github/workflows/     # CI/CD pipelines
└── README.md
```

### Environment Variables
```env
# Backend
AWS_REGION=us-east-1
DYNAMODB_TABLE_NAME=orders
S3_BUCKET_NAME=order-invoices-bucket
SNS_TOPIC_ARN=arn:aws:sns:us-east-1:123456789012:order-notifications
JWT_SECRET=your-jwt-secret

# Frontend
REACT_APP_API_BASE_URL=http://localhost:8080/api
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues and questions:
- Create an issue on GitHub
- Check the documentation
- Review the troubleshooting section

---

**Built with ❤️ for modern order management**