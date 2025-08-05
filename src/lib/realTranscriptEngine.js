import {
  runELA,
  runCopyMove,
  runCompression,
  runTextConsistency,
  runMetadataAnalysis,
  runNoiseAnalysis,
} from './advanced-forensics-integration';

export class RealTranscriptEnsembleEngine {
  constructor() {
    this.models = [
      { name: 'ELA', fn: runELA, weight: 0.30 },
      { name: 'CopyMove', fn: runCopyMove, weight: 0.25 },
      { name: 'Compression', fn: runCompression, weight: 0.20 },
      { name: 'Text', fn: runTextConsistency, weight: 0.15 },
      { name: 'Metadata', fn: runMetadataAnalysis, weight: 0.05 },
      { name: 'Noise', fn: runNoiseAnalysis, weight: 0.05 },
    ];
  }

  async analyze(buffer) {
    const votes = [];
    let weightedScore = 0;
    let totalWeight = 0;

    for (let { name, fn, weight } of this.models) {
      const result = await fn(buffer);
      votes.push({ name, ...result, weight });
      weightedScore += result.fraud_probability * weight;
      totalWeight += weight;
    }

    const finalFraudProbability = weightedScore / totalWeight;
    const status =
      finalFraudProbability >= 0.65
        ? 'HIGH'
        : finalFraudProbability >= 0.35
        ? 'MEDIUM'
        : finalFraudProbability >= 0.15
        ? 'LOW'
        : 'MINIMAL';

    return { finalFraudProbability, status, votes };
  }
}