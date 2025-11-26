# Intelligent Document Processing System

A comprehensive AWS-based solution for document OCR, classification, and summarization with a modern React frontend.

## 🏗️ Architecture Overview

This system provides end-to-end document processing capabilities including:
- **Document Upload & Storage** - Secure S3-based document storage
- **OCR Processing** - Text extraction using Amazon Textract
- **Document Classification** - AI-powered document categorization using Amazon Comprehend
- **Content Summarization** - Intelligent document summarization using Amazon Bedrock
- **Real-time Status Tracking** - WebSocket-based progress monitoring
- **Modern Web Interface** - React-based frontend with Tailwind CSS

## 📁 Project Structure

```
├── frontend/                 # React frontend application
│   ├── src/                 # Source code
│   ├── public/              # Static assets
│   └── package.json         # Dependencies and scripts
├── backend/                 # AWS Lambda functions
│   └── lambda/              # Lambda function implementations
├── cdk/                     # AWS CDK infrastructure code
│   ├── lib/                 # CDK stack definitions
│   ├── bin/                 # CDK app entry point
│   └── test/                # Infrastructure tests
├── generated-diagrams/      # Architecture diagrams
├── pricing/                 # Cost analysis documents
├── specs/                   # Technical specifications
├── tasks/                   # Development tasks
└── jira-stories-summary.md  # User stories and requirements
```

## 🚀 Quick Start

### Prerequisites
- AWS CLI configured with appropriate permissions
- Node.js 18+ and npm
- AWS CDK CLI installed (`npm install -g aws-cdk`)

### 1. Deploy Infrastructure
```bash
cd cdk
npm install
cdk bootstrap  # First time only
cdk deploy
```

### 2. Deploy Frontend
```bash
cd frontend
npm install
npm run build
# Deploy to S3 bucket created by CDK
```

### 3. Access the Application
After deployment, the CDK will output the CloudFront distribution URL for accessing the application.

## 🏛️ AWS Architecture

### Core Services
- **Amazon S3** - Document storage and static website hosting
- **Amazon Textract** - OCR and document analysis
- **Amazon Comprehend** - Document classification
- **Amazon Bedrock** - Content summarization
- **AWS Lambda** - Serverless compute functions
- **Amazon DynamoDB** - Document metadata and status tracking
- **Amazon API Gateway** - REST API endpoints
- **AWS Step Functions** - Workflow orchestration
- **Amazon CloudFront** - Content delivery network

### Processing Pipeline
1. **Upload** → Document uploaded to S3 bucket
2. **OCR** → Textract extracts text content
3. **Classification** → Comprehend categorizes document type
4. **Summarization** → Bedrock generates content summary
5. **Storage** → Results stored in DynamoDB
6. **Notification** → Real-time updates via WebSocket

## 📊 Architecture Diagrams

The `generated-diagrams/` folder contains detailed architecture diagrams:
- **Main Architecture** - Overall system design
- **Data Flow** - Document processing pipeline
- **Processing Pipeline** - Step-by-step workflow
- **Deployment Architecture** - AWS service relationships

## 💰 Cost Analysis

Detailed cost analysis and optimization recommendations are available in the `pricing/` directory:
- Monthly cost estimates for different usage patterns
- Cost optimization strategies
- Resource scaling recommendations

## 🔧 Configuration

### Environment Variables
The system uses the following key configuration parameters:
- `DOCUMENT_BUCKET` - S3 bucket for document storage
- `RESULTS_TABLE` - DynamoDB table for processing results
- `BEDROCK_MODEL_ID` - Amazon Bedrock model for summarization

### Security
- All S3 buckets use server-side encryption
- Lambda functions follow least-privilege IAM policies
- API Gateway endpoints use AWS IAM authentication
- CloudFront distributions include security headers

## 🧪 Testing

### Infrastructure Tests
```bash
cd cdk
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📈 Monitoring & Observability

The system includes comprehensive monitoring:
- **CloudWatch Logs** - Centralized logging for all components
- **CloudWatch Metrics** - Performance and usage metrics
- **X-Ray Tracing** - Distributed request tracing
- **CloudWatch Alarms** - Automated alerting for issues

## 🔄 CI/CD Pipeline

The project includes GitHub Actions workflows for:
- Automated testing on pull requests
- Infrastructure deployment via CDK
- Frontend deployment to S3/CloudFront
- Security scanning and compliance checks

## 📚 Documentation

Additional documentation is available in the following directories:
- `specs/` - Technical specifications and requirements
- `tasks/` - Development tasks and implementation notes
- `jira-stories-summary.md` - User stories and acceptance criteria

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in this repository
- Review the documentation in the `specs/` directory
- Check the cost analysis in the `pricing/` directory

## 🏷️ Tags

`aws` `serverless` `document-processing` `ocr` `textract` `comprehend` `bedrock` `react` `typescript` `cdk` `lambda` `s3` `dynamodb`
