export interface LegalTerm {
  id: string;
  term: string;
  definition: string;
  category: 'contract' | 'intellectual-property' | 'employment' | 'corporate' | 'real-estate';
  context: string;
}

export interface LegalRisk {
  id: string;
  type: 'liability' | 'compliance' | 'financial' | 'operational' | 'reputational';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  mitigation: string;
}

export interface LegalObligation {
  id: string;
  type: 'payment' | 'delivery' | 'performance' | 'compliance' | 'reporting';
  description: string;
  deadline: string;
  responsibleParty: string;
}

export const legalDocuments = [
  {
    id: 'doc-1',
    content: 'Indemnification Clause: Party A agrees to indemnify and hold harmless Party B from any claims, damages, or losses arising from Party A\'s negligence or willful misconduct. This indemnification extends to attorneys\' fees and costs.',
    metadata: {
      docId: 'doc-1',
      category: 'contract',
      riskType: 'liability',
      severity: 'high',
    },
  },
  {
    id: 'doc-2',
    content: 'Confidentiality Agreement: Both parties agree to maintain confidentiality of all proprietary information shared during the term of this agreement. Confidential information includes trade secrets, customer lists, and financial data.',
    metadata: {
      docId: 'doc-2',
      category: 'contract',
      riskType: 'compliance',
      severity: 'medium',
    },
  },
  {
    id: 'doc-3',
    content: 'Non-Compete Clause: Employee agrees not to work for competitors or engage in similar business activities within a 50-mile radius for 12 months after termination of employment.',
    metadata: {
      docId: 'doc-3',
      category: 'employment',
      riskType: 'operational',
      severity: 'medium',
    },
  },
  {
    id: 'doc-4',
    content: 'Force Majeure: Neither party shall be liable for failure to perform obligations due to events beyond reasonable control, including natural disasters, war, or government actions.',
    metadata: {
      docId: 'doc-4',
      category: 'contract',
      riskType: 'operational',
      severity: 'low',
    },
  },
  {
    id: 'doc-5',
    content: 'Payment Terms: Buyer shall pay Seller within 30 days of invoice. Late payments will incur interest at 1.5% per month. All payments shall be made in US dollars.',
    metadata: {
      docId: 'doc-5',
      category: 'contract',
      riskType: 'financial',
      severity: 'medium',
    },
  },
  {
    id: 'doc-6',
    content: 'Intellectual Property Rights: All intellectual property created during the term of this agreement shall remain the sole property of the creating party unless otherwise specified in writing.',
    metadata: {
      docId: 'doc-6',
      category: 'intellectual-property',
      riskType: 'compliance',
      severity: 'medium',
    },
  },
];

export const legalTerms: LegalTerm[] = [
  {
    id: 'term-1',
    term: 'Indemnification',
    definition: 'A contractual obligation where one party agrees to compensate the other for losses or damages.',
    category: 'contract',
    context: 'Used to allocate risk between parties in commercial agreements.',
  },
  {
    id: 'term-2',
    term: 'Force Majeure',
    definition: 'A clause that frees parties from liability or obligation when extraordinary events occur.',
    category: 'contract',
    context: 'Protects parties from unforeseeable circumstances like natural disasters.',
  },
  {
    id: 'term-3',
    term: 'Non-Compete',
    definition: 'A contractual restriction preventing an employee from working for competitors after leaving.',
    category: 'employment',
    context: 'Used to protect trade secrets and customer relationships.',
  },
  {
    id: 'term-4',
    term: 'Confidentiality',
    definition: 'An obligation to keep certain information private and not disclose it to unauthorized parties.',
    category: 'contract',
    context: 'Essential for protecting proprietary information and trade secrets.',
  },
  {
    id: 'term-5',
    term: 'Intellectual Property',
    definition: 'Legal rights protecting creations of the mind, including patents, copyrights, and trademarks.',
    category: 'intellectual-property',
    context: 'Critical for technology companies and creative industries.',
  },
];

export const legalRisks: LegalRisk[] = [
  {
    id: 'risk-1',
    type: 'liability',
    severity: 'high',
    description: 'Unlimited indemnification obligations may expose party to significant financial risk.',
    mitigation: 'Consider caps on indemnification and mutual indemnification provisions.',
  },
  {
    id: 'risk-2',
    type: 'compliance',
    severity: 'medium',
    description: 'Broad confidentiality requirements may conflict with regulatory disclosure obligations.',
    mitigation: 'Include carve-outs for required regulatory disclosures.',
  },
  {
    id: 'risk-3',
    type: 'operational',
    severity: 'medium',
    description: 'Non-compete clauses may be unenforceable in certain jurisdictions.',
    mitigation: 'Ensure scope is reasonable and compliant with local laws.',
  },
  {
    id: 'risk-4',
    type: 'financial',
    severity: 'medium',
    description: 'Late payment penalties may be excessive and unenforceable.',
    mitigation: 'Verify interest rates comply with usury laws.',
  },
  {
    id: 'risk-5',
    type: 'reputational',
    severity: 'low',
    description: 'Public disclosure of confidential information may damage reputation.',
    mitigation: 'Implement robust data protection and access controls.',
  },
];

export const legalObligations: LegalObligation[] = [
  {
    id: 'obligation-1',
    type: 'payment',
    description: 'Pay invoices within 30 days of receipt',
    deadline: '30 days after invoice',
    responsibleParty: 'Buyer',
  },
  {
    id: 'obligation-2',
    type: 'delivery',
    description: 'Deliver goods within 14 days of order confirmation',
    deadline: '14 days after order',
    responsibleParty: 'Seller',
  },
  {
    id: 'obligation-3',
    type: 'compliance',
    description: 'Maintain confidentiality of shared information',
    deadline: 'Ongoing',
    responsibleParty: 'Both parties',
  },
  {
    id: 'obligation-4',
    type: 'reporting',
    description: 'Submit quarterly compliance reports',
    deadline: 'Quarterly',
    responsibleParty: 'Service provider',
  },
  {
    id: 'obligation-5',
    type: 'performance',
    description: 'Meet service level agreement metrics',
    deadline: 'Monthly',
    responsibleParty: 'Service provider',
  },
];
