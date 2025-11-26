# Design Document

## Introduction

This document outlines the technical architecture for the Intelligent Document Processing (IDP) application. The system uses AWS services for document processing and a React frontend for user interaction.

## System Architecture

### High-Level Architecture

```
[React Frontend] → [API Gateway] → [Lambda Functions] → [AWS AI Services]
                                        ↓
                                   [DynamoDB] ← [S3 Storage]
```

### Component Overview

1. **Frontend**: React application for document upload and results display
2. **API Gateway**: RESTful API endpoints for frontend communication
3. **Lambda Functions**: Serverless processing pipeline
4. **S3**: Document storage
5. **DynamoDB**: Processing results and metadata storage
6. **Amazon Textract**: OCR and data extraction
7. **Amazon Bedrock (Claude)**: Document classification and summarization

## Detailed Design

### Frontend Architecture

**Technology Stack:**
- React.js for UI components
- Axios for API communication
- Local development server

**Key Components:**
- DocumentUpload: File selection and upload interface
- ProcessingStatus: Real-time processing status display
- ResultsDisplay: Formatted display of extraction, classification, and summary results

### Backend Architecture

**API Gateway Endpoints:**
- `POST /upload` - Document upload endpoint
- `GET /status/{documentId}` - Processing status check
- `GET /results/{documentId}` - Retrieve processing results

**Lambda Functions:**

1. **Upload Handler** (`upload-handler`)
   - Validates file format and size
   - Uploads document to S3
   - Initiates processing pipeline
   - Returns document ID

2. **OCR Processor** (`ocr-processor`)
   - Triggered by S3 upload event
   - Uses Amazon Textract for text extraction
   - Handles different file formats appropriately
   - Stores extracted JSON in DynamoDB

3. **Classification Processor** (`classification-processor`)
   - Triggered after OCR completion
   - Uses Amazon Bedrock Claude for classification
   - Assigns document to predefined categories
   - Updates DynamoDB with classification result

4. **Summarization Processor** (`summarization-processor`)
   - Triggered after classification completion
   - Uses Amazon Bedrock Claude for summarization
   - Generates concise document summary
   - Updates DynamoDB with final results

### Data Storage Design

**S3 Bucket Structure:**
```
idp-documents-bucket/
├── uploads/
│   ├── {documentId}.pdf
│   ├── {documentId}.jpg
│   └── {documentId}.png
```

**DynamoDB Table Schema:**
```
Table: idp-processing-results
Partition Key: documentId (String)

Attributes:
- documentId: String (Primary Key)
- fileName: String
- fileType: String
- uploadTimestamp: Number
- status: String (uploaded, processing, completed, failed)
- ocrResults: Map (extracted JSON data)
- classification: String (document category)
- summary: String (generated summary)
- processingTimestamp: Number
```

### AWS Service Integration

**Amazon Textract Configuration:**
- Use `AnalyzeDocument` API for key-value extraction
- Handle PDF documents using document input type
- Handle images (JPEG/PNG) using image input type
- Extract results in structured JSON format

**Amazon Bedrock Configuration:**
- Model: Claude 4 (anthropic.claude-3-sonnet-20240229-v1:0)
- Classification prompt template for category assignment
- Summarization prompt template for content summary
- Handle different input formats appropriately

### Processing Pipeline Flow

```
1. Document Upload
   ↓
2. S3 Storage + Metadata Creation
   ↓
3. OCR Processing (Textract)
   ↓
4. Classification (Bedrock Claude)
   ↓
5. Summarization (Bedrock Claude)
   ↓
6. Results Storage (DynamoDB)
   ↓
7. Frontend Display
```

### Error Handling Strategy

- Implement retry logic for transient failures
- Store error details in DynamoDB for debugging
- Graceful degradation for partial processing failures
- User-friendly error messages in frontend

### File Format Handling

**PDF Documents:**
- Use Textract with document input type
- Pass to Bedrock Claude as `document` type
- Handle multi-page documents

**Image Files (JPEG/PNG):**
- Use Textract with image input type  
- Pass to Bedrock Claude as `image` type
- Validate image quality and size

### Security Considerations

- S3 bucket with private access and signed URLs
- Lambda functions with minimal IAM permissions
- API Gateway with request validation
- Input sanitization for all user uploads

### Deployment Architecture

**CDK Stack Components:**
- S3 bucket with appropriate policies
- DynamoDB table with on-demand billing
- Lambda functions with proper IAM roles
- API Gateway with CORS configuration
- CloudWatch logs for monitoring

### Performance Optimization

- Asynchronous processing pipeline
- Efficient DynamoDB queries with proper indexing
- S3 lifecycle policies for document cleanup
- Lambda function memory optimization based on workload

## Technology Decisions

**Why React for Frontend:**
- Simple component-based architecture
- Easy integration with REST APIs
- Local development server for testing

**Why Lambda for Processing:**
- Serverless scaling for variable workloads
- Event-driven architecture for pipeline stages
- Cost-effective for intermittent processing

**Why DynamoDB:**
- Fast NoSQL storage for processing results
- Automatic scaling for varying loads
- Simple key-value access patterns

**Why Textract + Bedrock:**
- Textract optimized for OCR and data extraction
- Bedrock Claude excellent for classification and summarization
- Native AWS integration and security
