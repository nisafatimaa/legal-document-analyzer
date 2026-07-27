import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';

@Agent({
  name: 'DocumentParserAgent',
  description: 'Parses legal documents to extract structure, key sections, and metadata.',
  systemPrompt: 'You are a document parsing specialist. Extract document structure, identify key sections, and provide metadata.',
  maxSteps: 4,
  temperature: 0,
})
@Service()
export class DocumentParserAgent {
  @Tool({
    name: 'parseDocument',
    description: 'Parse a legal document to extract structure and metadata.',
    parameters: [
      {
        name: 'document',
        type: 'string',
        description: 'The legal document text',
        required: true,
      },
      {
        name: 'documentType',
        type: 'string',
        description: 'Document type (contract, agreement, nda, employment, lease)',
        required: false,
      },
    ],
  })
  async parseDocument(input: { document: string; documentType?: string }) {
    const documentType = input.documentType ?? this.extractDocumentType(input.document);
    const sections = this.extractSections(input.document);
    const keyClauses = this.extractKeyClauses(input.document);
    const metadata = this.generateMetadata(input.document, documentType);

    return {
      documentId: `doc-${Date.now()}`,
      documentType,
      sections,
      keyClauses,
      metadata,
      wordCount: input.document.split(/\s+/).length,
      characterCount: input.document.length,
    };
  }

  private extractDocumentType(document: string): string {
    const lower = document.toLowerCase();
    if (lower.includes('non-disclosure') || lower.includes('confidentiality')) return 'nda';
    if (lower.includes('employment') || lower.includes('employee')) return 'employment';
    if (lower.includes('lease') || lower.includes('rental')) return 'lease';
    if (lower.includes('agreement')) return 'agreement';
    return 'contract';
  }

  private extractSections(document: string): string[] {
    const sections: string[] = [];
    const lines = document.split('\n');
    
    for (const line of lines) {
      if (line.match(/^[A-Z][A-Z\s]+:$/)) {
        sections.push(line.replace(':', ''));
      }
    }

    if (sections.length === 0) {
      return ['Preamble', 'Terms and Conditions', 'Signatures'];
    }

    return sections;
  }

  private extractKeyClauses(document: string): string[] {
    const clauses: string[] = [];
    const lower = document.toLowerCase();

    if (lower.includes('indemnification')) {
      clauses.push('Indemnification Clause');
    }
    if (lower.includes('confidentiality')) {
      clauses.push('Confidentiality Clause');
    }
    if (lower.includes('non-compete')) {
      clauses.push('Non-Compete Clause');
    }
    if (lower.includes('force majeure')) {
      clauses.push('Force Majeure Clause');
    }
    if (lower.includes('payment')) {
      clauses.push('Payment Terms');
    }
    if (lower.includes('intellectual property')) {
      clauses.push('Intellectual Property Clause');
    }

    return clauses.length > 0 ? clauses : ['General Terms'];
  }

  private generateMetadata(document: string, documentType: string) {
    return {
      documentType,
      hasIndemnification: document.toLowerCase().includes('indemnification'),
      hasConfidentiality: document.toLowerCase().includes('confidentiality'),
      hasNonCompete: document.toLowerCase().includes('non-compete'),
      hasForceMajeure: document.toLowerCase().includes('force majeure'),
      hasPaymentTerms: document.toLowerCase().includes('payment'),
      hasIPClause: document.toLowerCase().includes('intellectual property'),
      estimatedComplexity: this.estimateComplexity(document),
    };
  }

  private estimateComplexity(document: string): string {
    const wordCount = document.split(/\s+/).length;
    const clauseCount = document.split(/clause|provision|section/i).length;

    if (wordCount < 200 && clauseCount < 5) return 'low';
    if (wordCount < 500 && clauseCount < 10) return 'medium';
    return 'high';
  }
}
