import type { EmbeddingProvider } from '@hazeljs/rag';

export class LocalLegalEmbeddingProvider implements EmbeddingProvider {
  private readonly vocabulary = [
    'indemnification',
    'liability',
    'contract',
    'agreement',
    'confidentiality',
    'non-compete',
    'force majeure',
    'intellectual property',
    'payment',
    'delivery',
    'compliance',
    'risk',
    'obligation',
    'deadline',
    'legal',
    'term',
    'clause',
    'provision',
    'party',
    'breach',
  ];

  async embed(text: string): Promise<number[]> {
    const normalized = text.toLowerCase();
    return this.vocabulary.map((term) => {
      const matches = normalized.match(new RegExp(`\\b${term}\\b`, 'g'));
      return matches?.length ?? 0;
    });
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map((text) => this.embed(text)));
  }

  getDimension(): number {
    return this.vocabulary.length;
  }
}
