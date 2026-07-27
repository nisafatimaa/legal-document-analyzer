import { HazelModule } from '@hazeljs/core';
import { AIModule } from '@hazeljs/ai';
import { AgentModule } from '@hazeljs/agent';
import { CacheModule } from '@hazeljs/cache';
import { ConfigModule } from '@hazeljs/config';
import { GuardrailsModule } from '@hazeljs/guardrails';
import { InspectorModule } from '@hazeljs/inspector';
import { RAGModule } from '@hazeljs/rag';
import { LegalManagerAgent } from './agents/legal-manager.agent';
import { DocumentParserAgent } from './agents/document-parser.agent';
import { TermExtractorAgent } from './agents/term-extractor.agent';
import { RiskAnalyzerAgent } from './agents/risk-analyzer.agent';
import { ObligationSummarizerAgent } from './agents/obligation-summarizer.agent';
import { HealthController } from './health.controller';
import { LegalAnalyzerLocalLLMProvider } from './providers/legal-analyzer-llm.provider';
import { LegalController } from './legal/legal.controller';
import { LegalKnowledgeBaseService } from './legal/legal-kb.service';

@HazelModule({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env', '.env.local'],
      isGlobal: true,
    }) as any,
    CacheModule.forRoot({
      strategy: 'memory',
      isGlobal: true,
    }) as any,
    InspectorModule.forRoot({
      inspectorBasePath: '/__hazel',
      developmentOnly: true,
    }) as any,
    GuardrailsModule.forRoot({
      redactPIIByDefault: true,
      blockInjectionByDefault: true,
      blockToxicityByDefault: true,
    }) as any,
    AIModule,
    RAGModule,
    AgentModule.forRoot({
      runtime: {
        llmProvider: new LegalAnalyzerLocalLLMProvider(),
        defaultMaxSteps: 8,
        defaultTimeout: 15000,
        enableObservability: true,
        enableMetrics: true,
        enableRetry: true,
        enableCircuitBreaker: true,
        rateLimitPerMinute: 120,
      },
    }) as any,
  ],
  controllers: [HealthController, LegalController],
  providers: [
    LegalKnowledgeBaseService,
    DocumentParserAgent,
    TermExtractorAgent,
    RiskAnalyzerAgent,
    ObligationSummarizerAgent,
    LegalManagerAgent,
  ],
})
export class AppModule {}
