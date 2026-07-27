import { Body, Controller, Get, Post } from '@hazeljs/core';
import { AgentService } from '@hazeljs/agent';
import type { AgentExecutionResult } from '@hazeljs/agent';
import { LegalManagerAgent } from '../agents/legal-manager.agent';
import { DocumentParserAgent } from '../agents/document-parser.agent';
import { TermExtractorAgent } from '../agents/term-extractor.agent';
import { RiskAnalyzerAgent } from '../agents/risk-analyzer.agent';
import { ObligationSummarizerAgent } from '../agents/obligation-summarizer.agent';
import { LegalAnalyzerLocalLLMProvider } from '../providers/legal-analyzer-llm.provider';
import { LegalKnowledgeBaseService } from './legal-kb.service';

interface LegalRequestBody {
  message: string;
  userId?: string;
  sessionId?: string;
}

@Controller('legal')
export class LegalController {
  private runtimeConfigured = false;

  constructor(
    private readonly agentService: AgentService,
    private readonly knowledgeBase: LegalKnowledgeBaseService
  ) {}

  @Post('parse')
  async parse(@Body() body: LegalRequestBody) {
    return this.executeAgent('DocumentParserAgent', body);
  }

  @Post('terms')
  async terms(@Body() body: LegalRequestBody) {
    return this.executeAgent('TermExtractorAgent', body);
  }

  @Post('risks')
  async risks(@Body() body: LegalRequestBody) {
    return this.executeAgent('RiskAnalyzerAgent', body);
  }

  @Post('obligations')
  async obligations(@Body() body: LegalRequestBody) {
    return this.executeAgent('ObligationSummarizerAgent', body);
  }

  @Post('manager')
  async manager(@Body() body: LegalRequestBody) {
    return this.executeAgent('LegalManagerAgent', body);
  }

  @Post('supervisor')
  async supervisor(@Body() body: LegalRequestBody) {
    this.ensureRuntimeConfigured();
    const runtime = this.agentService.getRuntime();
    const supervisor = runtime.createSupervisor({
      name: 'legal-analysis-supervisor',
      workers: ['DocumentParserAgent', 'TermExtractorAgent', 'RiskAnalyzerAgent', 'ObligationSummarizerAgent'],
      maxRounds: 4,
      systemPrompt:
        'You supervise a legal analysis assistant. Route document parsing to DocumentParserAgent, term extraction to TermExtractorAgent, risk analysis to RiskAnalyzerAgent, and obligation summarization to ObligationSummarizerAgent. Finish as soon as the delegated result is sufficient.',
    });

    const result = await supervisor.run(body.message, {
      sessionId: body.sessionId,
      userId: body.userId,
    });

    return {
      response: result.response,
      success: result.success,
      rounds: result.rounds.map((round) => ({
        round: round.round,
        worker: round.decision.worker ?? 'supervisor',
        action: round.decision.action,
        thought: round.decision.thought ?? null,
      })),
      duration: result.totalDuration,
    };
  }

  @Post('rag/search')
  async ragSearch(@Body() body: { query: string; topK?: number }) {
    return this.knowledgeBase.answer(body.query, body.topK ?? 3);
  }

  @Get('runtime')
  async runtime() {
    this.ensureRuntimeConfigured();
    const runtime = this.agentService.getRuntime();
    return {
      agents: runtime.getAgents(),
      tools: Object.fromEntries(
        runtime.getAgents().map((agent) => [
          agent,
          runtime.getAgentTools(agent).map((tool) => tool.name),
        ])
      ),
      metrics: runtime.getMetricsSummary(),
      circuitBreaker: runtime.getCircuitBreakerStatus(),
      rateLimiter: runtime.getRateLimiterStatus(),
      health: await runtime.healthCheck(),
    };
  }

  private async executeAgent(agentName: string, body: LegalRequestBody) {
    this.ensureRuntimeConfigured();
    const result = await this.agentService.execute(agentName, body.message, {
      sessionId: body.sessionId,
      userId: body.userId,
      enableMemory: true,
      enableRAG: agentName === 'DocumentParserAgent',
      metadata: {
        channel: 'api',
        demo: 'legal-document-analyzer',
      },
    });

    return this.formatExecution(result);
  }

  private formatExecution(result: AgentExecutionResult) {
    return {
      executionId: result.executionId,
      agentId: result.agentId,
      state: result.state,
      response: result.response,
      error: result.error?.message,
      duration: result.duration,
      steps: result.steps.map((step) => ({
        step: step.stepNumber,
        state: step.state,
        action: step.action?.type,
        tool: step.action?.toolName ?? null,
        toolInput: step.action?.toolInput ?? null,
        toolOutput: step.result?.output ?? null,
        error: step.error?.message ?? step.result?.error ?? null,
        duration: step.duration ?? null,
      })),
    };
  }

  private ensureRuntimeConfigured() {
    if (this.runtimeConfigured) {
      return;
    }

    const runtime = this.agentService.getRuntime();
    runtime.setLLMProvider(new LegalAnalyzerLocalLLMProvider());
    (runtime as unknown as { toolRegistry?: { clear: () => void } }).toolRegistry?.clear();

    const registeredAgents = new Set(runtime.getAgents());
    if (!registeredAgents.has('DocumentParserAgent')) {
      runtime.registerAgent(DocumentParserAgent);
    }
    if (!registeredAgents.has('TermExtractorAgent')) {
      runtime.registerAgent(TermExtractorAgent);
    }
    if (!registeredAgents.has('RiskAnalyzerAgent')) {
      runtime.registerAgent(RiskAnalyzerAgent);
    }
    if (!registeredAgents.has('ObligationSummarizerAgent')) {
      runtime.registerAgent(ObligationSummarizerAgent);
    }
    if (!registeredAgents.has('LegalManagerAgent')) {
      runtime.registerAgent(LegalManagerAgent);
    }

    runtime.registerAgentInstance('DocumentParserAgent', new DocumentParserAgent());
    runtime.registerAgentInstance('TermExtractorAgent', new TermExtractorAgent());
    runtime.registerAgentInstance('RiskAnalyzerAgent', new RiskAnalyzerAgent());
    runtime.registerAgentInstance('ObligationSummarizerAgent', new ObligationSummarizerAgent());
    runtime.registerAgentInstance('LegalManagerAgent', new LegalManagerAgent());
    this.runtimeConfigured = true;
  }
}
