const { TextractClient, AnalyzeDocumentCommand } = require('@aws-sdk/client-textract');
const { DynamoDBClient, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');

const textract = new TextractClient();
const dynamodb = new DynamoDBClient();

exports.handler = async (event) => {
  for (const record of event.Records) {
    const bucket = record.s3.bucket.name;
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));
    const documentId = key.split('/')[1].split('.')[0];
    
    try {
      const command = new AnalyzeDocumentCommand({
        Document: {
          S3Object: {
            Bucket: bucket,
            Name: key,
          },
        },
        FeatureTypes: ['FORMS', 'TABLES'],
      });
      
      const response = await textract.send(command);
      
      // Extract key-value pairs
      const keyValuePairs = {};
      const keyMap = {};
      const valueMap = {};
      
      // Build maps for keys and values
      response.Blocks.forEach(block => {
        if (block.BlockType === 'KEY_VALUE_SET') {
          if (block.EntityTypes && block.EntityTypes.includes('KEY')) {
            keyMap[block.Id] = block;
          } else if (block.EntityTypes && block.EntityTypes.includes('VALUE')) {
            valueMap[block.Id] = block;
          }
        }
      });
      
      // Match keys with values
      Object.values(keyMap).forEach(keyBlock => {
        if (keyBlock.Relationships) {
          const valueRelation = keyBlock.Relationships.find(r => r.Type === 'VALUE');
          if (valueRelation && valueRelation.Ids) {
            const valueBlock = valueMap[valueRelation.Ids[0]];
            if (valueBlock) {
              const keyText = getBlockText(keyBlock, response.Blocks);
              const valueText = getBlockText(valueBlock, response.Blocks);
              keyValuePairs[keyText] = valueText;
            }
          }
        }
      });
      
      // Update DynamoDB
      await dynamodb.send(new UpdateItemCommand({
        TableName: process.env.TABLE_NAME,
        Key: { documentId: { S: documentId } },
        UpdateExpression: 'SET ocrResults = :ocr, #status = :status',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: {
          ':ocr': { S: JSON.stringify(keyValuePairs) },
          ':status': { S: 'ocr_complete' }
        }
      }));
      
    } catch (error) {
      console.error('OCR processing error:', error);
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
};

function getBlockText(block, blocks) {
  let text = '';
  if (block.Relationships) {
    const childRelation = block.Relationships.find(r => r.Type === 'CHILD');
    if (childRelation && childRelation.Ids) {
      childRelation.Ids.forEach(childId => {
        const childBlock = blocks.find(b => b.Id === childId);
        if (childBlock && childBlock.BlockType === 'WORD') {
          text += childBlock.Text + ' ';
        }
      });
    }
  }
  return text.trim();
}
