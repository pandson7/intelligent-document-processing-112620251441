const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');
const { DynamoDBClient, UpdateItemCommand, GetItemCommand } = require('@aws-sdk/client-dynamodb');
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');

const bedrock = new BedrockRuntimeClient();
const dynamodb = new DynamoDBClient();
const s3 = new S3Client();

exports.handler = async (event) => {
  for (const record of event.Records) {
    if (record.eventName === 'MODIFY') {
      const documentId = record.dynamodb.Keys.documentId.S;
      const newStatus = record.dynamodb.NewImage?.status?.S;
      
      if (newStatus === 'ocr_complete') {
        try {
          // Get document details
          const getResponse = await dynamodb.send(new GetItemCommand({
            TableName: process.env.TABLE_NAME,
            Key: { documentId: { S: documentId } }
          }));
          
          const item = getResponse.Item;
          const ocrResults = JSON.parse(item.ocrResults.S);
          const fileType = item.fileType.S;
          const s3Key = item.s3Key.S;
          
          let content;
          if (fileType === 'application/pdf') {
            // For PDF, get the document from S3
            const s3Response = await s3.send(new GetObjectCommand({
              Bucket: process.env.BUCKET_NAME,
              Key: s3Key
            }));
            const buffer = await streamToBuffer(s3Response.Body);
            content = {
              type: 'document',
              source: {
                type: 'base64',
                media_type: 'application/pdf',
                data: buffer.toString('base64')
              }
            };
          } else {
            // For images, get from S3
            const s3Response = await s3.send(new GetObjectCommand({
              Bucket: process.env.BUCKET_NAME,
              Key: s3Key
            }));
            const buffer = await streamToBuffer(s3Response.Body);
            content = {
              type: 'image',
              source: {
                type: 'base64',
                media_type: fileType,
                data: buffer.toString('base64')
              }
            };
          }
          
          const prompt = `Classify this document into one of these categories: Dietary Supplement, Stationery, Kitchen Supplies, Medicine, Driver License, Invoice, W2, Other.

OCR extracted data: ${JSON.stringify(ocrResults)}

Respond with only the category name.`;

          const messages = [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                content
              ]
            }
          ];

          const command = new InvokeModelCommand({
            modelId: 'global.anthropic.claude-sonnet-4-20250514-v1:0',
            body: JSON.stringify({
              anthropic_version: 'bedrock-2023-05-31',
              max_tokens: 100,
              messages: messages
            })
          });

          const response = await bedrock.send(command);
          const responseBody = JSON.parse(new TextDecoder().decode(response.body));
          const classification = responseBody.content[0].text.trim();

          // Update DynamoDB
          await dynamodb.send(new UpdateItemCommand({
            TableName: process.env.TABLE_NAME,
            Key: { documentId: { S: documentId } },
            UpdateExpression: 'SET classification = :classification, #status = :status',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: {
              ':classification': { S: classification },
              ':status': { S: 'classification_complete' }
            }
          }));

        } catch (error) {
          console.error('Classification error:', error);
          await dynamodb.send(new UpdateItemCommand({
            TableName: process.env.TABLE_NAME,
            Key: { documentId: { S: documentId } },
            UpdateExpression: 'SET #status = :status, errorMessage = :error',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: {
              ':status': { S: 'failed' },
              ':error': { S: error.message }
            }
          }));
        }
      }
    }
  }
};

async function streamToBuffer(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
