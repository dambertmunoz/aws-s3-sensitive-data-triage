import type { Control } from './types.js';

export const PROJECT_NAME = 'aws-s3-sensitive-data-triage';
export const AWS_SERVICE_FOCUS = 'Amazon S3 and Amazon Macie';
export const DOMAIN = 's3-data-safety';

export const DEFAULT_CONTROLS: Control[] = [
  { name: 'classification-before-ingest', weight: 35, requiredTags: ["classification","pii"] },
  { name: 'bucket-boundary', weight: 25, requiredTags: ["s3","boundary"] },
  { name: 'retention-policy', weight: 20, requiredTags: ["retention"] },
  { name: 'encryption-check', weight: 20, requiredTags: ["encryption"] }
];

export const RECOMMENDATIONS = [
  'Make the deterministic gate run in CI before deployment.',
  'Keep AWS and Bedrock calls behind adapters so tests remain fast and credential-free.',
  'Emit structured audit events for every blocked or manually reviewed workload.',
  'Review control weights during architecture reviews instead of burying them in prompts.'
];
