import { Service } from '@hazeljs/core';
import { MemoryVectorStore, RAGPipeline, RetrievalStrategy } from '@hazeljs/rag';
import type { SearchResult } from '@hazeljs/rag';
import { legalDocuments } from '../data/legal-fixtures';
import { LocalLegalEmbeddingProvider } from '../providers/local-embedding.provider';

@Service()
export class LegalKnowledgeBaseService {
  private readonly embeddings = new LocalLegalEmbeddingProvider();
  private readonly vectorStore = new MemoryVectorStore(this.embeddings);
  private readonly rag = new RAGPipeline({
    vectorStore: this.vectorStore,
    embeddingProvider: this.embeddings,
    topK: 3,
  });

  private initialized = false;

  async onModuleInit() {
    await this.ensureInitialized();
  }

  async search(query: string, topK = 3): Promise<SearchResult[]> {
    await this.ensureInitialized();
    return this.rag.retrieve(query, { topK }, RetrievalStrategy.HYBRID);
  }

  async answer(query: string, topK = 3) {
    const sources = await this.search(query, topK);
    return {
      answer: sources.map((source) => source.content).join('\n\n'),
      sources: sources.map((source) => ({
        id: source.id,
        score: Number(source.score.toFixed(3)),
        category: source.metadata?.category,
        riskType: source.metadata?.riskType,
        severity: source.metadata?.severity,
      })),
    };
  }

  private async ensureInitialized() {
    if (this.initialized) {
      return;
    }

    await this.rag.initialize();
    await this.rag.addDocuments(legalDocuments);
    this.initialized = true;
  }
}
