import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';
import { legalRisks } from '../data/legal-fixtures';

@Agent({
  name: 'RiskAnalyzerAgent',
  description: 'Analyzes legal documents for risks and provides mitigation strategies.',
  systemPrompt: 'You are a risk analysis specialist. Identify legal risks, assess severity, and suggest mitigations.',
  maxSteps: 4,
  temperature: 0,
})
@Service()
export class RiskAnalyzerAgent {
  @Tool({
    name: 'analyzeRisks',
    description: 'Analyze a legal document for risks.',
    parameters: [
      {
        name: 'document',
        type: 'string',
        description: 'The legal document text',
        required: true,
      },
      {
        name: 'riskType',
        type: 'string',
        description: 'Risk type to focus on (liability, compliance, financial, operational, reputational)',
        required: false,
      },
    ],
  })
  async analyzeRisks(input: { document: string; riskType?: string }) {
    const riskType = input.riskType ?? this.extractRiskType(input.document);
    const identifiedRisks = this.identifyRisks(input.document, riskType);
    const severityAssessment = this.assessSeverity(identifiedRisks);
    const mitigations = this.provideMitigations(identifiedRisks);

    return {
      riskType,
      identifiedRisks,
      severityAssessment,
      mitigations,
      riskSummary: this.calculateRiskSummary(identifiedRisks),
      recommendations: this.generateRecommendations(identifiedRisks),
    };
  }

  private extractRiskType(document: string): string {
    const lower = document.toLowerCase();
    if (lower.includes('indemnification') || lower.includes('liability')) return 'liability';
    if (lower.includes('compliance') || lower.includes('regulatory')) return 'compliance';
    if (lower.includes('payment') || lower.includes('financial')) return 'financial';
    if (lower.includes('non-compete') || lower.includes('operational')) return 'operational';
    return 'liability';
  }

  private identifyRisks(document: string, riskType: string) {
    const lower = document.toLowerCase();
    const identifiedRisks = legalRisks.filter((risk) => {
      if (risk.type !== riskType && riskType !== 'liability') return false;
      
      if (risk.type === 'liability' && lower.includes('indemnification')) return true;
      if (risk.type === 'compliance' && lower.includes('confidentiality')) return true;
      if (risk.type === 'operational' && lower.includes('non-compete')) return true;
      if (risk.type === 'financial' && lower.includes('payment')) return true;
      
      return false;
    });

    return identifiedRisks.length > 0 ? identifiedRisks : [legalRisks[0]];
  }

  private assessSeverity(risks: any[]) {
    return risks.map((risk) => ({
      type: risk.type,
      severity: risk.severity,
      impact: this.assessImpact(risk.severity),
    }));
  }

  private assessImpact(severity: string): string {
    const impacts: Record<string, string> = {
      low: 'Minimal impact on operations',
      medium: 'Moderate impact requiring attention',
      high: 'Significant impact requiring mitigation',
      critical: 'Severe impact requiring immediate action',
    };
    return impacts[severity] ?? 'Unknown impact';
  }

  private provideMitigations(risks: any[]) {
    return risks.map((risk) => ({
      type: risk.type,
      mitigation: risk.mitigation,
      priority: this.getPriority(risk.severity),
    }));
  }

  private getPriority(severity: string): string {
    const priorities: Record<string, string> = {
      low: 'low',
      medium: 'medium',
      high: 'high',
      critical: 'critical',
    };
    return priorities[severity] ?? 'medium';
  }

  private calculateRiskSummary(risks: any[]) {
    const severityCounts = risks.reduce((acc, risk) => {
      acc[risk.severity] = (acc[risk.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalRisks: risks.length,
      severityBreakdown: severityCounts,
      highestSeverity: this.getHighestSeverity(risks),
      overallRiskLevel: this.calculateOverallRiskLevel(risks),
    };
  }

  private getHighestSeverity(risks: any[]): string {
    const severityOrder = ['low', 'medium', 'high', 'critical'];
    for (const severity of severityOrder.reverse()) {
      if (risks.some((risk) => risk.severity === severity)) {
        return severity;
      }
    }
    return 'low';
  }

  private calculateOverallRiskLevel(risks: any[]): string {
    if (risks.some((risk) => risk.severity === 'critical')) return 'critical';
    if (risks.some((risk) => risk.severity === 'high')) return 'high';
    if (risks.some((risk) => risk.severity === 'medium')) return 'medium';
    return 'low';
  }

  private generateRecommendations(risks: any[]) {
    return risks.map((risk) => ({
      risk: risk.type,
      recommendation: risk.mitigation,
      timeframe: this.getTimeframe(risk.severity),
    }));
  }

  private getTimeframe(severity: string): string {
    const timeframes: Record<string, string> = {
      low: 'Review within 30 days',
      medium: 'Address within 14 days',
      high: 'Address within 7 days',
      critical: 'Immediate attention required',
    };
    return timeframes[severity] ?? 'Review as needed';
  }
}
