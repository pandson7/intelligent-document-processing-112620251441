const { DynamoDBClient, GetItemCommand } = require('@aws-sdk/client-dynamodb');

const dynamodb = new DynamoDBClient();

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const documentId = event.pathParameters.documentId;
    
    const response = await dynamodb.send(new GetItemCommand({
      TableName: process.env.TABLE_NAME,
      Key: { documentId: { S: documentId } }
    }));
    
    if (!response.Item) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Document not found' })
      };
    }
    
    const item = response.Item;
    const result = {
      documentId: item.documentId.S,
      fileName: item.fileName.S,
      status: item.status.S,
      uploadTimestamp: parseInt(item.uploadTimestamp.N),
    };
    
    if (item.ocrResults) {
      result.ocrResults = JSON.parse(item.ocrResults.S);
    }
    
    if (item.classification) {
      result.classification = item.classification.S;
    }
    
    if (item.summary) {
      result.summary = item.summary.S;
    }
    
    if (item.processingTimestamp) {
      result.processingTimestamp = parseInt(item.processingTimestamp.N);
    }
    
    if (item.errorMessage) {
      result.errorMessage = item.errorMessage.S;
    }
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result)
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
