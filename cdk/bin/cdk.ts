#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { IntelligentDocumentProcessingStack112620251441 } from '../lib/cdk-stack';

const app = new cdk.App();
new IntelligentDocumentProcessingStack112620251441(app, 'IntelligentDocumentProcessingStack112620251441', {
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },
});
