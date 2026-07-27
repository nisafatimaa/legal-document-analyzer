import { Service } from '@hazeljs/core';
import { Agent, Tool } from '@hazeljs/agent';
import { legalObligations } from '../data/legal-fixtures';

@Agent({
  name: 'ObligationSummarizerAgent',
  description: 'Summarizes legal obligations, deadlines, and responsible parties.',
  systemPrompt: 'You are an obligation summarization specialist. Extract obligations, identify deadlines, and specify responsible parties.',
  maxSteps: 4,
  temperature: 0,
})
@Service()
export class ObligationSummarizerAgent {
  @Tool({
    name: 'summarizeObligations',
    description: 'Summarize obligations from a legal document.',
    parameters: [
      {
        name: 'document',
        type: 'string',
        description: 'The legal document text',
        required: true,
      },
      {
        name: 'obligationType',
        type: 'string',
        description: 'Obligation type to focus on (payment, delivery, performance, compliance, reporting)',
        required: false,
      },
    ],
  })
  async summarizeObligations(input: { document: string; obligationType?: string }) {
    const obligationType = input.obligationType ?? this.extractObligationType(input.document);
    const obligations = this.extractObligations(input.document, obligationType);
    const deadlines = this.extractDeadlines(obligations);
    const responsibleParties = this.extractResponsibleParties(obligations);

    return {
      obligationType,
      obligations,
      deadlines,
      responsibleParties,
      obligationSummary: this.calculateObligationSummary(obligations),
      timeline: this.generateTimeline(obligations),
    };
  }

  private extractObligationType(document: string): string {
    const lower = document.toLowerCase();
    if (lower.includes('payment') || lower.includes('pay')) return 'payment';
    if (lower.includes('delivery') || lower.includes('deliver')) return 'delivery';
    if (lower.includes('performance') || lower.includes('perform')) return 'performance';
    if (lower.includes('compliance') || lower.includes('comply')) return 'compliance';
    if (lower.includes('report') || lower.includes('reporting')) return 'reporting';
    return 'payment';
  }

  private extractObligations(document: string, obligationType: string) {
    const lower = document.toLowerCase();
    const obligations = legalObligations.filter((obligation) => {
      if (obligation.type !== obligationType && obligationType !== 'payment') return false;
      
      if (obligation.type === 'payment' && lower.includes('payment')) return true;
      if (obligation.type === 'delivery' && lower.includes('delivery')) return true;
      if (obligation.type === 'compliance' && lower.includes('confidentiality')) return true;
      
      return false;
    });

    return obligations.length > 0 ? obligations : [legalObligations[0]];
  }

  private extractDeadlines(obligations: any[]) {
    return obligations.map((obligation) => ({
      obligation: obligation.description,
      deadline: obligation.deadline,
      urgency: this.assessUrgency(obligation.deadline),
    }));
  }

  private assessUrgency(deadline: string): string {
    const lower = deadline.toLowerCase();
    if (lower.includes('immediate') || lower.includes('asap')) return 'urgent';
    if (lower.includes('30 days') || lower.includes('month')) return 'moderate';
    if (lower.includes('ongoing') || lower.includes('continuous')) return 'ongoing';
    return 'standard';
  }

  private extractResponsibleParties(obligations: any[]) {
    return obligations.map((obligation) => ({
      obligation: obligation.description,
      responsibleParty: obligation.responsibleParty,
      accountability: this.assessAccountability(obligation.responsibleParty),
    }));
  }

  private assessAccountability(party: string): string {
    if (party.toLowerCase().includes('both')) return 'shared';
    if (party.toLowerCase().includes('buyer') || party.toLowerCase().includes('seller')) return 'single';
    return 'specified';
  }

  private calculateObligationSummary(obligations: any[]) {
    const typeCounts = obligations.reduce((acc, obligation) => {
      acc[obligation.type] = (acc[obligation.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalObligations: obligations.length,
      typeBreakdown: typeCounts,
      mostCommonType: this.getMostCommonType(obligations),
      urgentObligations: obligations.filter((o) => this.assessUrgency(o.deadline) === 'urgent').length,
    };
  }

  private getMostCommonType(obligations: any[]): string {
    const typeCounts = obligations.reduce((acc, obligation) => {
      acc[obligation.type] = (acc[obligation.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const sorted = Object.entries(typeCounts).sort((a, b) => (b[1] as number) - (a[1] as number));
    return (sorted[0]?.[0] as string) ?? 'general';
  }

  private generateTimeline(obligations: any[]) {
    return obligations.map((obligation) => ({
      obligation: obligation.description,
      deadline: obligation.deadline,
      responsibleParty: obligation.responsibleParty,
      sequence: this.getSequence(obligation.deadline),
    })).sort((a, b) => a.sequence - b.sequence);
  }

  private getSequence(deadline: string): number {
    const lower = deadline.toLowerCase();
    if (lower.includes('immediate')) return 1;
    if (lower.includes('14 days')) return 2;
    if (lower.includes('30 days')) return 3;
    if (lower.includes('monthly')) return 4;
    if (lower.includes('quarterly')) return 5;
    if (lower.includes('ongoing')) return 6;
    return 10;
  }
}
