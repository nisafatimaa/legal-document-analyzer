import { Service } from '@hazeljs/core';
import { Agent, Delegate } from '@hazeljs/agent';

@Agent({
  name: 'LegalManagerAgent',
  description: 'Coordinates document parsing, term extraction, risk analysis, and obligation summarization.',
  systemPrompt: 'You are the legal manager orchestrator. Parse documents, extract terms, analyze risks, and summarize obligations.',
  maxSteps: 8,
  temperature: 0,
})
@Service()
export class LegalManagerAgent {
  @Delegate({
    agent: 'DocumentParserAgent',
    description: 'Parse a legal document to extract structure and metadata.',
    inputField: 'input',
  })
  async analyzeLegalRequest(input: string): Promise<string> {
    return '';
  }

  @Delegate({
    agent: 'DocumentParserAgent',
    description: 'Parse the document from the user request.',
    inputField: 'input',
  })
  async parseDocument(input: string): Promise<string> {
    return '';
  }

  @Delegate({
    agent: 'TermExtractorAgent',
    description: 'Extract legal terms and definitions.',
    inputField: 'input',
  })
  async extractTerms(input: string): Promise<string> {
    return '';
  }

  @Delegate({
    agent: 'RiskAnalyzerAgent',
    description: 'Analyze legal risks.',
    inputField: 'input',
  })
  async analyzeRisks(input: string): Promise<string> {
    return '';
  }

  @Delegate({
    agent: 'ObligationSummarizerAgent',
    description: 'Summarize legal obligations.',
    inputField: 'input',
  })
  async summarizeObligations(input: string): Promise<string> {
    return '';
  }
}
