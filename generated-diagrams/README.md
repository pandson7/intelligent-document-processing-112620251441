# Intelligent Document Processing - Architecture Diagrams

This directory contains AWS architecture diagrams for the Intelligent Document Processing (IDP) application.

## Generated Diagrams

### 1. Main Architecture (`idp_main_architecture.png`)
- **Purpose**: High-level overview of the complete system architecture
- **Components**: 
  - React Frontend for user interaction
  - API Gateway for REST endpoints
  - Lambda functions for processing pipeline
  - S3 for document storage
  - DynamoDB for results storage
  - Amazon Textract for OCR
  - Amazon Bedrock (Claude) for AI processing
- **Flow**: Shows the main data flow from user upload to results display

### 2. Processing Pipeline (`idp_processing_pipeline.png`)
- **Purpose**: Detailed step-by-step processing workflow
- **Stages**:
  1. Document Upload (React → API Gateway → Lambda)
  2. Document Storage (S3 + DynamoDB metadata)
  3. OCR Processing (Textract extraction)
  4. Classification (Bedrock Claude analysis)
  5. Summarization (Bedrock Claude summary)
  6. Results Display (API → Frontend)
- **Flow**: Vertical flow showing sequential processing stages

### 3. Data Flow by File Type (`idp_data_flow.png`)
- **Purpose**: Shows how different file formats are processed
- **File Types**: PDF documents, JPEG images, PNG images
- **Processing Paths**: 
  - PDFs → Textract Document API
  - Images → Textract Image API
  - Both paths → Bedrock Claude for classification and summarization
- **APIs**: Upload, Status, and Results endpoints
- **Storage**: Unified DynamoDB table structure

### 4. Deployment Architecture (`idp_deployment_architecture.png`)
- **Purpose**: CDK deployment structure and AWS service organization
- **Layers**:
  - Frontend Layer (React application)
  - API Layer (API Gateway with CORS)
  - Compute Layer (Lambda functions)
  - Storage Layer (S3 and DynamoDB)
  - AI Services Layer (Textract and Bedrock)
  - Security & Monitoring (IAM roles, CloudWatch)
- **Event Flow**: S3 events and Lambda triggers

## Architecture Highlights

### Key AWS Services Used
- **Amazon Textract**: OCR and document data extraction
- **Amazon Bedrock (Claude)**: Document classification and summarization
- **AWS Lambda**: Serverless processing pipeline
- **Amazon S3**: Document storage with event notifications
- **Amazon DynamoDB**: NoSQL database for processing results
- **Amazon API Gateway**: REST API with CORS support

### Design Principles
- **Serverless Architecture**: No server management required
- **Event-Driven Processing**: S3 events trigger processing pipeline
- **Asynchronous Processing**: Non-blocking pipeline stages
- **Scalable Storage**: S3 for documents, DynamoDB for results
- **Security**: IAM roles with minimal permissions
- **Monitoring**: CloudWatch logs for all Lambda functions

### Data Flow Summary
1. User uploads document via React frontend
2. API Gateway routes to Upload Handler Lambda
3. Document stored in S3, metadata in DynamoDB
4. S3 event triggers OCR Processor Lambda
5. Textract extracts text and data from document
6. Classification Processor uses Bedrock Claude for categorization
7. Summarization Processor uses Bedrock Claude for summary
8. All results stored in DynamoDB
9. Frontend retrieves and displays results via API

### File Structure
```
generated-diagrams/
├── README.md (this file)
├── idp_main_architecture.png
├── idp_processing_pipeline.png
├── idp_data_flow.png
└── idp_deployment_architecture.png
```

## Technical Implementation Notes

- **No Authentication**: Prototype application without user authentication
- **No CloudFront**: Direct React frontend without CDN
- **DynamoDB Only**: Single database for all processing results
- **Event-Driven**: S3 upload events trigger processing chain
- **Error Handling**: Built into Lambda functions with CloudWatch logging
- **CORS Enabled**: API Gateway configured for frontend access

These diagrams provide a comprehensive visual representation of the Intelligent Document Processing application architecture, suitable for development, deployment, and documentation purposes.
