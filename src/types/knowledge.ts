// Knowverse Content Model Types (PRD Section 11)

export type PublicationStatus = 'draft' | 'review' | 'published';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type RelationshipType =
  | 'is-a-type-of'
  | 'part-of'
  | 'influences'
  | 'depends-on'
  | 'developed-from'
  | 'related-to'
  | 'applied-in'
  | 'contrasts-with'
  | 'shares-principle-with';

export type SourceTier = 'A' | 'B' | 'C' | 'D' | 'E';

export interface KnowledgeSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  tier: SourceTier;
  sourceType: string;
  publicationDate?: string;
  accessedAt?: string;
  notes?: string;
}

export interface KnowledgeSubdomain {
  id: string;
  name: string;
  description: string;
}

export interface KnowledgeDomain {
  id: string;
  slug: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  subdomains: KnowledgeSubdomain[];
  featuredConceptIds: string[];
  status: 'draft' | 'published';
}

export interface ConceptSourceRef {
  sourceId: string;
  title: string;
  url: string;
  publisher: string;
  sourceType: string;
  accessedAt?: string;
}

export interface ConceptImage {
  url: string;
  alt: string;
  credit?: string;
  license?: string;
  sourceUrl?: string;
}

export interface KnowledgeConcept {
  id: string;
  slug: string;
  title: string;
  domainId: string;
  subdomainId?: string;
  summary: string;
  beginnerExplanation: string;
  detailedExplanation: string;
  howItWorks?: string;
  examples: string[];
  applications: string[];
  historicalContext?: string;
  difficulty: DifficultyLevel;
  tags: string[];
  image?: ConceptImage;
  relationshipIds: string[];
  relatedPeople?: string[];
  sources: ConceptSourceRef[];
  status: PublicationStatus;
  lastReviewed?: string;
}

export interface KnowledgeRelationship {
  id: string;
  sourceConceptId: string;
  targetConceptId: string;
  type: RelationshipType;
  explanation: string;
  sources: string[];
  status: PublicationStatus;
  featured?: boolean;
}

export interface LearningPath {
  id: string;
  slug: string;
  title: string;
  summary: string;
  objectives: string[];
  prerequisites: string[];
  conceptIds: string[];
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  sources: string[];
  status: PublicationStatus;
}

export type DateConfidence = 'exact' | 'approximate' | 'range';

export interface TimelineEntry {
  id: string;
  title: string;
  dateLabel: string;
  sortYear: number;
  dateKind: 'event' | 'publication' | 'standard' | 'recognition';
  dateConfidence: DateConfidence;
  explanation: string;
  linkedConceptIds: string[];
  sources: string[];
}

export interface Timeline {
  id: string;
  slug: string;
  title: string;
  introduction: string;
  entries: TimelineEntry[];
  status: PublicationStatus;
}

export type ChallengeType =
  | 'guess-concept'
  | 'match-concepts'
  | 'find-connection'
  | 'order-discoveries'
  | 'choose-explanation';

export interface Challenge {
  id: string;
  type: ChallengeType;
  difficulty: DifficultyLevel;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  conceptIds: string[];
  sources: string[];
}

export const RELATIONSHIP_LABELS: Record<RelationshipType, { label: string; meaning: string }> = {
  'is-a-type-of': {
    label: 'Is a type of',
    meaning: 'Belongs to a broader category',
  },
  'part-of': {
    label: 'Part of',
    meaning: 'Component or subsystem within a larger concept',
  },
  influences: {
    label: 'Influences',
    meaning: 'Materially shaped or inspired another concept',
  },
  'depends-on': {
    label: 'Depends on',
    meaning: 'Relies on another concept or prerequisite',
  },
  'developed-from': {
    label: 'Developed from',
    meaning: 'Historically or technically emerged from another concept',
  },
  'related-to': {
    label: 'Related to',
    meaning: 'Meaningful link not covered by a narrower type',
  },
  'applied-in': {
    label: 'Applied in',
    meaning: 'Used in practice inside a domain or system',
  },
  'contrasts-with': {
    label: 'Contrasts with',
    meaning: 'Represents a distinct or competing paradigm',
  },
  'shares-principle-with': {
    label: 'Shares principle with',
    meaning: 'Shares a defined underlying mathematical or conceptual principle',
  },
};
