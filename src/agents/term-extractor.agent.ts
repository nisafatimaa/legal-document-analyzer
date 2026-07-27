import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';
import { legalTerms } from '../data/legal-fixtures';

@Agent({
  name: 'TermExtractorAgent',
  description: 'Extracts legal terms, definitions, and context from documents.',
  systemPrompt: 'You are a term extraction specialist. Identify legal terms and provide definitions with context.',
  maxSteps: 4,
  temperature: 0,
})
@Service()
export class TermExtractorAgent {
  @Tool({
    name: 'extractTerms',
    description: 'Extract legal terms and definitions from a document.',
    parameters: [
      {
        name: 'document',
        type: 'string',
        description: 'The legal document text',
        required: true,
      },
      {
        name: 'category',
        type: 'string',
        description: 'Legal category (contract, intellectual-property, employment, corporate, real-estate)',
        required: false,
      },
    ],
  })
  async extractTerms(input: { document: string; category?: string }) {
    const category = input.category ?? this.extractCategory(input.document);
    const foundTerms = this.findTermsInDocument(input.document, category);
    const definitions = this.provideDefinitions(foundTerms);

    return {
      category,
      foundTerms,
      definitions,
      termCount: foundTerms.length,
      context: this.provideContext(foundTerms),
    };
  }

  private extractCategory(document: string): string {
    const categories = ['contract', 'intellectual-property', 'employment', 'corporate', 'real-estate'];
    const lower = document.toLowerCase();
    for (const category of categories) {
      if (lower.includes(category)) {
        return category;
      }
    }
    return 'contract';
  }

  private findTermsInDocument(document: string, category: string): string[] {
    const lower = document.toLowerCase();
    const foundTerms: string[] = [];

    for (const legalTerm of legalTerms) {
      if (legalTerm.category === category || category === 'contract') {
        if (lower.includes(legalTerm.term.toLowerCase())) {
          foundTerms.push(legalTerm.term);
        }
      }
    }

    return foundTerms.length > 0 ? foundTerms : ['General Legal Terms'];
  }

  private provideDefinitions(terms: string[]) {
    return terms.map((term) => {
      const legalTerm = legalTerms.find((lt) => lt.term === term);
      return {
        term,
        definition: legalTerm?.definition ?? 'Standard legal definition',
        category: legalTerm?.category ?? 'general',
      };
    });
  }

  private provideContext(terms: string[]) {
    return terms.map((term) => {
      const legalTerm = legalTerms.find((lt) => lt.term === term);
      return {
        term,
        context: legalTerm?.context ?? 'Common legal context',
      };
    });
  }
}
