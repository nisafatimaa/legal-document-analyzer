import { DocumentParserAgent } from '../agents/document-parser.agent';
import { TermExtractorAgent } from '../agents/term-extractor.agent';
import { RiskAnalyzerAgent } from '../agents/risk-analyzer.agent';
import { ObligationSummarizerAgent } from '../agents/obligation-summarizer.agent';
import { LegalManagerAgent } from '../agents/legal-manager.agent';
import { LegalKnowledgeBaseService } from '../legal/legal-kb.service';

async function runLegalEval() {
  const knowledgeBase = new LegalKnowledgeBaseService();
  await knowledgeBase.onModuleInit();

  console.log('Running Legal Document Analyzer Evaluation...\n');

  console.log('=== Document Parser Agent ===');
  
  const documentParserAgent = new DocumentParserAgent();
  
  try {
    const result1 = await documentParserAgent.parseDocument({
      document: 'Indemnification Clause: Party A agrees to indemnify and hold harmless Party B from any claims arising from negligence.',
      documentType: 'contract',
    });
    const passed1 = 
      result1.documentType === 'contract' &&
      result1.keyClauses.length > 0;
    console.log(`${passed1 ? '✓' : '✗'} Parse contract document with indemnification clause`);
  } catch (error) {
    console.log(`✗ Parse contract document with indemnification clause - Error: ${error}`);
  }

  try {
    const result2 = await documentParserAgent.parseDocument({
      document: 'Non-Compete Clause: Employee agrees not to work for competitors within 50 miles for 12 months.',
      documentType: 'employment',
    });
    const passed2 = 
      result2.documentType === 'employment' &&
      result2.keyClauses.length > 0;
    console.log(`${passed2 ? '✓' : '✗'} Parse employment document with non-compete clause`);
  } catch (error) {
    console.log(`✗ Parse employment document with non-compete clause - Error: ${error}`);
  }

  console.log('\n=== Term Extractor Agent ===');
  
  const termExtractorAgent = new TermExtractorAgent();

  try {
    const result = await termExtractorAgent.extractTerms({
      document: 'Indemnification Clause: Party A agrees to indemnify Party B.',
      category: 'contract',
    });
    const passed = result.category === 'contract' && result.foundTerms.length > 0;
    console.log(`${passed ? '✓' : '✗'} Extract legal terms from contract document`);
  } catch (error) {
    console.log(`✗ Extract legal terms from contract document - Error: ${error}`);
  }

  console.log('\n=== Risk Analyzer Agent ===');
  
  const riskAnalyzerAgent = new RiskAnalyzerAgent();

  try {
    const result = await riskAnalyzerAgent.analyzeRisks({
      document: 'Indemnification Clause: Party A agrees to indemnify Party B from any claims.',
      riskType: 'liability',
    });
    const passed = result.riskType === 'liability' && result.identifiedRisks.length > 0;
    console.log(`${passed ? '✓' : '✗'} Analyze liability risks in document`);
  } catch (error) {
    console.log(`✗ Analyze liability risks in document - Error: ${error}`);
  }

  console.log('\n=== Obligation Summarizer Agent ===');
  
  const obligationSummarizerAgent = new ObligationSummarizerAgent();

  try {
    const result = await obligationSummarizerAgent.summarizeObligations({
      document: 'Payment Terms: Buyer shall pay Seller within 30 days of invoice.',
      obligationType: 'payment',
    });
    const passed = result.obligationType === 'payment' && result.obligations.length > 0;
    console.log(`${passed ? '✓' : '✗'} Summarize payment obligations`);
  } catch (error) {
    console.log(`✗ Summarize payment obligations - Error: ${error}`);
  }

  console.log('\nEvaluation complete!');
}

runLegalEval().catch((error) => {
  console.error('Evaluation failed:', error);
  process.exit(1);
});
