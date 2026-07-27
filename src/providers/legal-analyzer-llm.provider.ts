import type {
  LLMChatRequest,
  LLMChatResponse,
  LLMProvider,
  LLMToolCall,
} from '@hazeljs/agent';

export class LegalAnalyzerLocalLLMProvider implements LLMProvider {
  async chat(request: LLMChatRequest): Promise<LLMChatResponse> {
    const system = request.messages.find((message) => message.role === 'system')?.content ?? '';
    const user = request.messages[request.messages.length - 1]?.content ?? '';
    const transcript = request.messages.map((message) => message.content).join('\n');
    const toolNames = request.tools?.map((tool) => tool.function.name) ?? [];

    if (system.includes('Available workers:')) {
      return this.routeSupervisor(user);
    }

    if (toolNames.includes('parseDocument')) {
      return this.runDocumentParser(user, transcript);
    }

    if (toolNames.includes('extractTerms')) {
      return this.runTermExtractor(user, transcript);
    }

    if (toolNames.includes('analyzeRisks')) {
      return this.runRiskAnalyzer(user, transcript);
    }

    if (toolNames.includes('summarizeObligations')) {
      return this.runObligationSummarizer(user, transcript);
    }

    if (toolNames.includes('analyzeLegalRequest')) {
      return this.runManager(user, transcript);
    }

    return this.response('I can help analyze legal documents, extract terms, identify risks, and summarize obligations.');
  }

  async *streamChat(request: LLMChatRequest): AsyncIterable<{ content?: string; done?: boolean }> {
    const response = await this.chat(request);
    for (const token of response.content.split(/(\s+)/).filter(Boolean)) {
      yield { content: token };
    }
    yield { done: true };
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }

  getSupportedModels(): string[] {
    return ['local-legal-analyzer'];
  }

  private routeSupervisor(userMessage: string): LLMChatResponse {
    const task = this.extractOriginalTask(userMessage);
    const completed = userMessage.includes('Work completed so far:');

    if (completed) {
      return this.response(
        JSON.stringify({
          action: 'finish',
          thought: 'The specialist returned enough legal-analysis context.',
          response: this.summarizeFromContext(userMessage),
        })
      );
    }

    const route = this.pickRoute(task);
    const workerByRoute: Record<string, string> = {
      parse: 'DocumentParserAgent',
      terms: 'TermExtractorAgent',
      risks: 'RiskAnalyzerAgent',
      obligations: 'ObligationSummarizerAgent',
    };

    return this.response(
      JSON.stringify({
        action: 'delegate',
        worker: workerByRoute[route],
        subtask: task,
        thought: `Route to ${workerByRoute[route]} based on the legal analysis request.`,
      })
    );
  }

  private runDocumentParser(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: parseDocument]')) {
      return this.toolCall('parseDocument', {
        document: user,
        documentType: this.extractDocumentType(user) ?? 'contract',
      });
    }

    return this.response('Document parsing complete. Return document structure, key sections, and metadata.');
  }

  private runTermExtractor(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: extractTerms]')) {
      return this.toolCall('extractTerms', {
        document: user,
        category: this.extractCategory(user) ?? 'contract',
      });
    }

    return this.response('Term extraction complete. Return legal terms, definitions, and context.');
  }

  private runRiskAnalyzer(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: analyzeRisks]')) {
      return this.toolCall('analyzeRisks', {
        document: user,
        riskType: this.extractRiskType(user) ?? 'liability',
      });
    }

    return this.response('Risk analysis complete. Return identified risks, severity levels, and mitigation strategies.');
  }

  private runObligationSummarizer(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: summarizeObligations]')) {
      return this.toolCall('summarizeObligations', {
        document: user,
        obligationType: this.extractObligationType(user) ?? 'payment',
      });
    }

    return this.response('Obligation summarization complete. Return obligations, deadlines, and responsible parties.');
  }

  private runManager(user: string, transcript: string): LLMChatResponse {
    if (!transcript.includes('[Tool: analyzeLegalRequest]')) {
      return this.toolCall('analyzeLegalRequest', { input: user });
    }

    if (!transcript.includes('[Tool: parseDocument]')) {
      return this.toolCall('parseDocument', { input: user });
    }

    if (!transcript.includes('[Tool: extractTerms]')) {
      return this.toolCall('extractTerms', { input: user });
    }

    if (!transcript.includes('[Tool: analyzeRisks]')) {
      return this.toolCall('analyzeRisks', { input: user });
    }

    if (!transcript.includes('[Tool: summarizeObligations]')) {
      return this.toolCall('summarizeObligations', { input: user });
    }

    return this.response('Legal analysis complete. Combine document parsing, term extraction, risk analysis, and obligation summarization into a comprehensive analysis.');
  }

  private pickRoute(text: string): string {
    const lower = text.toLowerCase();
    if (/\bparse|structure|sections|metadata\b/.test(lower)) {
      return 'parse';
    }

    if (/\bterm|definition|legal jargon|explain\b/.test(lower)) {
      return 'terms';
    }

    if ((/\brisk|liability|danger|concern\b/).test(lower)) {
      return 'risks';
    }

    if ((/\bobligation|deadline|responsibility|requirement\b/).test(lower)) {
      return 'obligations';
    }

    return 'parse';
  }

  private summarizeFromContext(context: string): string {
    const result = context
      .split('Result:')
      .pop()
      ?.split('Decide the next action.')[0]
      ?.trim();
    return result || 'The legal analysis request was routed and completed.';
  }

  private extractOriginalTask(prompt: string): string {
    const match = prompt.match(/Original task:\s*([\s\S]*?)(?:\n\n|$)/i);
    return match?.[1]?.trim() || prompt;
  }

  private toolCall(name: string, args: Record<string, unknown>): LLMChatResponse {
    const call: LLMToolCall = {
      id: `call_${name}_${Date.now()}`,
      type: 'function',
      function: {
        name,
        arguments: JSON.stringify(args),
      },
    };

    return {
      content: `Calling ${name}.`,
      tool_calls: [call],
      finishReason: 'tool_calls',
    };
  }

  private response(content: string): LLMChatResponse {
    return {
      content,
      finishReason: 'stop',
      usage: {
        promptTokens: 0,
        completionTokens: content.length,
        totalTokens: content.length,
      },
    };
  }

  private extractDocumentType(text: string): string | undefined {
    const types = ['contract', 'agreement', 'nda', 'employment', 'lease'];
    const lower = text.toLowerCase();
    for (const type of types) {
      if (lower.includes(type)) {
        return type;
      }
    }
    return undefined;
  }

  private extractCategory(text: string): string | undefined {
    const categories = ['contract', 'intellectual-property', 'employment', 'corporate', 'real-estate'];
    const lower = text.toLowerCase();
    for (const category of categories) {
      if (lower.includes(category)) {
        return category;
      }
    }
    return undefined;
  }

  private extractRiskType(text: string): string | undefined {
    const riskTypes = ['liability', 'compliance', 'financial', 'operational', 'reputational'];
    const lower = text.toLowerCase();
    for (const riskType of riskTypes) {
      if (lower.includes(riskType)) {
        return riskType;
      }
    }
    return undefined;
  }

  private extractObligationType(text: string): string | undefined {
    const obligationTypes = ['payment', 'delivery', 'performance', 'compliance', 'reporting'];
    const lower = text.toLowerCase();
    for (const obligationType of obligationTypes) {
      if (lower.includes(obligationType)) {
        return obligationType;
      }
    }
    return undefined;
  }
}
