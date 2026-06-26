import { describe, expect, it } from 'vitest';
import { reviewWorkload } from '../src/engine.js';

const baseInput = {
  workload: 'production-ai-platform',
  objective: 'Validate s3-data-safety release readiness'
};

describe('aws-s3-sensitive-data-triage', () => {
  it('blocks high-confidence critical operational risk', () => {
    const decision = reviewWorkload({
      ...baseInput,
      signals: [
        {
          id: 'critical-risk',
          source: 'architecture-review',
          severity: 'critical',
          confidence: 0.96,
          evidence: 'Detected pii and missing unencrypted mitigation.',
          tags: ['pii', 'unencrypted', 's3']
        }
      ]
    });

    expect(decision.decision).toBe('block');
    expect(decision.riskScore).toBeGreaterThanOrEqual(70);
    expect(decision.findings[0]?.signalId).toBe('critical-risk');
  });

  it('passes when low-risk signals cover the expected controls', () => {
    const decision = reviewWorkload({
      ...baseInput,
      signals: [
        {
          id: 'healthy-control-set',
          source: 'ci-gate',
          severity: 'low',
          confidence: 0.8,
          evidence: 'Control evidence is present and reviewed.',
          tags: ["classification","retention","encryption","boundary"]
        }
      ]
    });

    expect(decision.decision).toBe('pass');
    expect(decision.controlCoverage).toBeGreaterThanOrEqual(50);
    expect(decision.riskScore).toBeLessThan(45);
  });

  it('deduplicates repeated signal ids before scoring', () => {
    const decision = reviewWorkload({
      ...baseInput,
      signals: [
        {
          id: 'repeatable-event',
          source: 'event-stream',
          severity: 'medium',
          confidence: 0.7,
          evidence: 'First occurrence should be retained.',
          tags: ['pii']
        },
        {
          id: 'repeatable-event',
          source: 'event-stream',
          severity: 'critical',
          confidence: 1,
          evidence: 'Duplicate occurrence should not inflate risk.',
          tags: ['unencrypted']
        }
      ]
    });

    expect(decision.findings).toHaveLength(1);
    expect(decision.findings[0]?.severity).toBe('medium');
  });
});
