export type ProjectType =
  | 'ecommerce'
  | 'business-website'
  | 'portfolio'
  | 'mobile-app'
  | 'saas'
  | 'management-system'
  | 'web-app'
  | 'graphic-design'
  | 'general-software'
  | 'unknown';

export type RequirementCategory =
  | 'objectives'
  | 'functional'
  | 'non-functional'
  | 'target-audience'
  | 'deliverables'
  | 'technical'
  | 'integrations'
  | 'budget'
  | 'timeline'
  | 'design'
  | 'content'
  | 'hosting'
  | 'maintenance'
  | 'responsibilities'
  | 'acceptance-criteria';

export type RequirementStatus = 'confirmed' | 'unclear' | 'missing';
export type Priority = 'high' | 'medium' | 'low';
export type Obligation = 'mandatory' | 'optional' | 'excluded' | 'unspecified';

export interface EvidenceReference {
  text: string;
  startIndex: number;
  endIndex: number;
  requirementId?: string;
  note?: string;
}

export interface AmbiguityDetail {
  expression: string;
  originalStatement: string;
  whyUnclear: string;
  informationRequired: string;
  suggestedQuestion: string;
}

export interface Requirement {
  id: string;
  title: string;
  description: string;
  category: RequirementCategory;
  status: RequirementStatus;
  priority: Priority;
  obligation: Obligation;
  evidence: EvidenceReference[];
  reasoning: string;
  templateFieldKey?: string;
  ambiguity?: AmbiguityDetail;
  relatedQuestionId?: string;
  /** Reserved for Round 3 conflict/dependency & clarification engine */
  meta?: {
    sourceType?: 'original-request' | 'template-gap';
    confidence?: 'high' | 'medium' | 'low';
    ruleId?: string;
  };
}

export interface SentenceSegment {
  text: string;
  startIndex: number;
  endIndex: number;
  kind: 'sentence' | 'bullet' | 'heading';
}

export interface ProjectDetectionResult {
  type: ProjectType;
  label: string;
  confidence: 'high' | 'medium' | 'low';
  matchedKeywords: string[];
  scores: Record<ProjectType, number>;
  fallbackUsed: boolean;
  reasoning: string;
}

export interface ClarificationQuestion {
  id: string;
  text: string;
  originalText: string;
  relatedRequirementId: string;
  relatedRequirementTitle: string;
  category: RequirementCategory;
  priority: Priority;
  reason: string;
  isEdited: boolean;
  selectedForMessage: boolean;
}

export interface BriefSection {
  id: string;
  title: string;
  content: string;
  generatedContent: string;
  status: 'confirmed' | 'partial' | 'tbc';
  isUserEdited: boolean;
  relatedRequirementIds: string[];
}

export interface ProjectBrief {
  projectName: string;
  projectTypeLabel: string;
  generatedAt: string;
  sections: BriefSection[];
}

export interface Deliverable {
  id: string;
  title: string;
  completed: boolean;
  relatedRequirementId?: string;
  relatedRequirementTitle?: string;
  origin: 'extracted' | 'manual';
  category: RequirementCategory;
}

export type ReadinessLevel =
  | 'insufficient'
  | 'clarification-required'
  | 'mostly-defined'
  | 'well-defined';

export interface ReadinessFieldBreakdown {
  key: string;
  label: string;
  category: RequirementCategory;
  critical: boolean;
  status: RequirementStatus;
  requirementId: string;
}

export interface ReadinessAssessment {
  score: number;
  level: ReadinessLevel;
  levelLabel: string;
  summary: string;
  formulaDescription: string;
  applicableCount: number;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  criticalMissing: ReadinessFieldBreakdown[];
  criticalUnclear: ReadinessFieldBreakdown[];
  fieldBreakdown: ReadinessFieldBreakdown[];
  warningMessage?: string;
  disclaimer: string;
}

export interface ProjectRequest {
  projectName: string;
  rawText: string;
  submittedAt: string;
}

export interface AnalysisValidationSummary {
  totalEvidenceChecked: number;
  validEvidenceCount: number;
  repairedEvidenceCount: number;
  droppedEvidenceCount: number;
  allInvariantsPass: boolean;
}

export interface ProjectAnalysis {
  id: string;
  request: ProjectRequest;
  projectDetection: ProjectDetectionResult;
  segments: SentenceSegment[];
  requirements: Requirement[];
  questions: ClarificationQuestion[];
  brief: ProjectBrief;
  deliverables: Deliverable[];
  readiness: ReadinessAssessment;
  validation: AnalysisValidationSummary;
  warnings: string[];
  processingTimeMs: number;
  analyzedAt: string;
  /** Versioned schema hook for Round 3 extensions */
  schemaVersion: '2.0';
}

export const CATEGORY_LABELS: Record<RequirementCategory, string> = {
  objectives: 'Objectives',
  functional: 'Functional',
  'non-functional': 'Non-functional',
  'target-audience': 'Target Audience',
  deliverables: 'Deliverables',
  technical: 'Technical',
  integrations: 'Integrations',
  budget: 'Budget',
  timeline: 'Timeline',
  design: 'Design',
  content: 'Content',
  hosting: 'Hosting',
  maintenance: 'Maintenance',
  responsibilities: 'Responsibilities',
  'acceptance-criteria': 'Acceptance Criteria',
};

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  ecommerce: 'E-commerce Website',
  'business-website': 'Business Website',
  portfolio: 'Portfolio Website',
  'mobile-app': 'Mobile Application',
  saas: 'SaaS Platform',
  'management-system': 'Management System',
  'web-app': 'Web Application',
  'graphic-design': 'Graphic Design Project',
  'general-software': 'General Software Project',
  unknown: 'General / Unclassified Project',
};

export const MAX_REQUEST_LENGTH = 50000;
export const SHORT_REQUEST_WORD_THRESHOLD = 8;
