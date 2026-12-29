import { z } from 'zod';

const safeUrlSchema = z
  .string()
  .url()
  .refine((u) => u.startsWith('https://') || u.startsWith('http://'), {
    message: 'URL must use http:// or https:// protocol',
  });

const slugSchema = z
  .string()
  .min(2)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case');

export const relationshipTypeSchema = z.enum([
  'is-a-type-of',
  'part-of',
  'influences',
  'depends-on',
  'developed-from',
  'related-to',
  'applied-in',
  'contrasts-with',
  'shares-principle-with',
]);

export const publicationStatusSchema = z.enum(['draft', 'review', 'published']);
export const difficultySchema = z.enum(['beginner', 'intermediate', 'advanced']);

export const sourceSchema = z.object({
  id: z.string().min(2),
  title: z.string().min(3),
  publisher: z.string().min(2),
  url: safeUrlSchema,
  tier: z.enum(['A', 'B', 'C', 'D', 'E']),
  sourceType: z.string().min(2),
  publicationDate: z.string().optional(),
  accessedAt: z.string().optional(),
  notes: z.string().optional(),
});

export const subdomainSchema = z.object({
  id: z.string().min(2),
  name: z.string().min(2),
  description: z.string().min(10),
});

export const domainSchema = z.object({
  id: z.string().min(2),
  slug: slugSchema,
  name: z.string().min(2),
  description: z.string().min(10),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  icon: z.string().min(2),
  subdomains: z.array(subdomainSchema),
  featuredConceptIds: z.array(z.string()),
  status: z.enum(['draft', 'published']),
});

export const conceptSourceRefSchema = z.object({
  sourceId: z.string().min(2),
  title: z.string().min(3),
  url: safeUrlSchema,
  publisher: z.string().min(2),
  sourceType: z.string().min(2),
  accessedAt: z.string().optional(),
});

export const conceptImageSchema = z.object({
  url: z.string().min(1),
  alt: z.string().min(5),
  credit: z.string().optional(),
  license: z.string().optional(),
  sourceUrl: safeUrlSchema.optional(),
});

export const conceptSchema = z.object({
  id: z.string().min(2),
  slug: slugSchema,
  title: z.string().min(2),
  domainId: z.string().min(2),
  subdomainId: z.string().optional(),
  summary: z.string().min(20),
  beginnerExplanation: z.string().min(40),
  detailedExplanation: z.string().min(80),
  howItWorks: z.string().optional(),
  examples: z.array(z.string().min(5)).min(1),
  applications: z.array(z.string().min(5)).min(1),
  historicalContext: z.string().optional(),
  difficulty: difficultySchema,
  tags: z.array(z.string().min(1)).min(1),
  image: conceptImageSchema.optional(),
  relationshipIds: z.array(z.string()),
  relatedPeople: z.array(z.string()).optional(),
  sources: z.array(conceptSourceRefSchema).min(1),
  status: publicationStatusSchema,
  lastReviewed: z.string().optional(),
});

export const relationshipSchema = z.object({
  id: z.string().min(2),
  sourceConceptId: z.string().min(2),
  targetConceptId: z.string().min(2),
  type: relationshipTypeSchema,
  explanation: z.string().min(15),
  sources: z.array(z.string().min(2)),
  status: publicationStatusSchema,
  featured: z.boolean().optional(),
});

export const learningPathSchema = z.object({
  id: z.string().min(2),
  slug: slugSchema,
  title: z.string().min(3),
  summary: z.string().min(20),
  objectives: z.array(z.string().min(5)).min(1),
  prerequisites: z.array(z.string()),
  conceptIds: z.array(z.string().min(2)).min(2),
  difficulty: difficultySchema,
  estimatedMinutes: z.number().int().positive(),
  sources: z.array(z.string().min(2)),
  status: publicationStatusSchema,
});

export const timelineEntrySchema = z.object({
  id: z.string().min(2),
  title: z.string().min(3),
  dateLabel: z.string().min(4),
  sortYear: z.number().int(),
  dateKind: z.enum(['event', 'publication', 'standard', 'recognition']),
  dateConfidence: z.enum(['exact', 'approximate', 'range']),
  explanation: z.string().min(20),
  linkedConceptIds: z.array(z.string().min(2)),
  sources: z.array(z.string().min(2)).min(1),
});

export const timelineSchema = z.object({
  id: z.string().min(2),
  slug: slugSchema,
  title: z.string().min(3),
  introduction: z.string().min(20),
  entries: z.array(timelineEntrySchema).min(1),
  status: publicationStatusSchema,
});

export const challengeSchema = z
  .object({
    id: z.string().min(2),
    type: z.enum([
      'guess-concept',
      'match-concepts',
      'find-connection',
      'order-discoveries',
      'choose-explanation',
    ]),
    difficulty: difficultySchema,
    question: z.string().min(10),
    options: z.array(z.string().min(1)).min(2),
    correctAnswer: z.string().min(1),
    explanation: z.string().min(15),
    conceptIds: z.array(z.string().min(2)).min(1),
    sources: z.array(z.string().min(2)).min(1),
  })
  .refine((c) => c.options.includes(c.correctAnswer), {
    message: 'correctAnswer must be one of the provided options',
  });

export interface ValidationIssue {
  level: 'error' | 'warning';
  code: string;
  message: string;
}

export interface KnowledgeDataset {
  domains: unknown;
  sources: unknown;
  concepts: unknown;
  relationships: unknown;
  learningPaths: unknown;
  timelines: unknown;
  challenges: unknown;
}

export function validateKnowledgeDataset(data: KnowledgeDataset): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  const domainsRes = z.array(domainSchema).safeParse(data.domains);
  const sourcesRes = z.array(sourceSchema).safeParse(data.sources);
  const conceptsRes = z.array(conceptSchema).safeParse(data.concepts);
  const relsRes = z.array(relationshipSchema).safeParse(data.relationships);
  const pathsRes = z.array(learningPathSchema).safeParse(data.learningPaths);
  const timelinesRes = z.array(timelineSchema).safeParse(data.timelines);
  const challengesRes = z.array(challengeSchema).safeParse(data.challenges);

  const checkResult = (label: string, res: { success: boolean; error?: z.ZodError }) => {
    if (!res.success && res.error) {
      for (const issue of res.error.issues) {
        issues.push({
          level: 'error',
          code: `SCHEMA_${label}`,
          message: `${label} ${issue.path.join('.')}: ${issue.message}`,
        });
      }
    }
  };

  checkResult('DOMAIN', domainsRes);
  checkResult('SOURCE', sourcesRes);
  checkResult('CONCEPT', conceptsRes);
  checkResult('RELATIONSHIP', relsRes);
  checkResult('PATH', pathsRes);
  checkResult('TIMELINE', timelinesRes);
  checkResult('CHALLENGE', challengesRes);

  if (
    !domainsRes.success ||
    !sourcesRes.success ||
    !conceptsRes.success ||
    !relsRes.success ||
    !pathsRes.success ||
    !timelinesRes.success ||
    !challengesRes.success
  ) {
    return issues;
  }

  const domainMap = new Map<string, (typeof domainsRes.data)[number]>();
  const domainSlugs = new Set<string>();
  for (const d of domainsRes.data) {
    if (domainMap.has(d.id)) {
      issues.push({ level: 'error', code: 'DUP_DOMAIN_ID', message: `Duplicate domain id: ${d.id}` });
    }
    if (domainSlugs.has(d.slug)) {
      issues.push({ level: 'error', code: 'DUP_DOMAIN_SLUG', message: `Duplicate domain slug: ${d.slug}` });
    }
    domainMap.set(d.id, d);
    domainSlugs.add(d.slug);
  }

  const sourceMap = new Map<string, (typeof sourcesRes.data)[number]>();
  for (const s of sourcesRes.data) {
    if (sourceMap.has(s.id)) {
      issues.push({ level: 'error', code: 'DUP_SOURCE_ID', message: `Duplicate source id: ${s.id}` });
    }
    if (s.tier === 'E') {
      issues.push({
        level: 'warning',
        code: 'TIER_E_SOURCE',
        message: `Source ${s.id} is Tier E; avoid relying on it as evidence`,
      });
    }
    sourceMap.set(s.id, s);
  }

  const conceptMap = new Map<string, (typeof conceptsRes.data)[number]>();
  const conceptSlugs = new Set<string>();
  for (const c of conceptsRes.data) {
    if (conceptMap.has(c.id)) {
      issues.push({ level: 'error', code: 'DUP_CONCEPT_ID', message: `Duplicate concept id: ${c.id}` });
    }
    if (conceptSlugs.has(c.slug)) {
      issues.push({ level: 'error', code: 'DUP_CONCEPT_SLUG', message: `Duplicate concept slug: ${c.slug}` });
    }
    conceptMap.set(c.id, c);
    conceptSlugs.add(c.slug);

    const dom = domainMap.get(c.domainId);
    if (!dom) {
      issues.push({
        level: 'error',
        code: 'MISSING_DOMAIN',
        message: `Concept ${c.id} references unknown domain ${c.domainId}`,
      });
    } else if (c.subdomainId && !dom.subdomains.some((sd) => sd.id === c.subdomainId)) {
      issues.push({
        level: 'error',
        code: 'MISSING_SUBDOMAIN',
        message: `Concept ${c.id} references unknown subdomain ${c.subdomainId} in ${c.domainId}`,
      });
    }

    for (const sRef of c.sources) {
      if (!sourceMap.has(sRef.sourceId)) {
        issues.push({
          level: 'error',
          code: 'MISSING_SOURCE',
          message: `Concept ${c.id} references unknown sourceId ${sRef.sourceId}`,
        });
      }
    }

    if (c.status === 'published' && c.sources.length === 0) {
      issues.push({
        level: 'error',
        code: 'PUBLISHED_NO_SOURCE',
        message: `Published concept ${c.id} has no sources`,
      });
    }
  }

  // Featured concepts check
  for (const d of domainsRes.data) {
    for (const fid of d.featuredConceptIds) {
      if (!conceptMap.has(fid)) {
        issues.push({
          level: 'error',
          code: 'MISSING_FEATURED_CONCEPT',
          message: `Domain ${d.id} features unknown concept ${fid}`,
        });
      }
    }
  }

  // Relationship checks
  const relIds = new Set<string>();
  const edgeKeys = new Set<string>();
  for (const r of relsRes.data) {
    if (relIds.has(r.id)) {
      issues.push({ level: 'error', code: 'DUP_REL_ID', message: `Duplicate relationship id: ${r.id}` });
    }
    relIds.add(r.id);

    if (r.sourceConceptId === r.targetConceptId) {
      issues.push({
        level: 'error',
        code: 'SELF_EDGE',
        message: `Relationship ${r.id} connects concept ${r.sourceConceptId} to itself`,
      });
    }
    if (!conceptMap.has(r.sourceConceptId)) {
      issues.push({
        level: 'error',
        code: 'MISSING_REL_SOURCE',
        message: `Relationship ${r.id} source ${r.sourceConceptId} does not exist`,
      });
    }
    if (!conceptMap.has(r.targetConceptId)) {
      issues.push({
        level: 'error',
        code: 'MISSING_REL_TARGET',
        message: `Relationship ${r.id} target ${r.targetConceptId} does not exist`,
      });
    }
    const edgeKey = `${r.sourceConceptId}|${r.type}|${r.targetConceptId}`;
    if (edgeKeys.has(edgeKey)) {
      issues.push({
        level: 'error',
        code: 'DUP_EDGE',
        message: `Duplicate relationship edge: ${edgeKey}`,
      });
    }
    edgeKeys.add(edgeKey);

    if (r.status === 'published' && r.sources.length === 0) {
      issues.push({
        level: 'error',
        code: 'REL_NO_SOURCE',
        message: `Published relationship ${r.id} must cite at least one source ID`,
      });
    }
    for (const sid of r.sources) {
      if (!sourceMap.has(sid)) {
        issues.push({
          level: 'error',
          code: 'REL_UNKNOWN_SOURCE',
          message: `Relationship ${r.id} references unknown source ${sid}`,
        });
      }
    }
  }

  // Concept relationshipIds check
  for (const c of conceptsRes.data) {
    for (const rid of c.relationshipIds) {
      if (!relIds.has(rid)) {
        issues.push({
          level: 'error',
          code: 'CONCEPT_UNKNOWN_REL',
          message: `Concept ${c.id} references unknown relationship ${rid}`,
        });
      }
    }
  }

  // Learning paths
  const pathSlugs = new Set<string>();
  for (const p of pathsRes.data) {
    if (pathSlugs.has(p.slug)) {
      issues.push({ level: 'error', code: 'DUP_PATH_SLUG', message: `Duplicate path slug: ${p.slug}` });
    }
    pathSlugs.add(p.slug);
    for (const cid of p.conceptIds) {
      if (!conceptMap.has(cid)) {
        issues.push({
          level: 'error',
          code: 'PATH_UNKNOWN_CONCEPT',
          message: `Learning path ${p.id} references unknown concept ${cid}`,
        });
      }
    }
    for (const sid of p.sources) {
      if (!sourceMap.has(sid)) {
        issues.push({
          level: 'error',
          code: 'PATH_UNKNOWN_SOURCE',
          message: `Learning path ${p.id} references unknown source ${sid}`,
        });
      }
    }
  }

  // Timelines
  const timelineSlugs = new Set<string>();
  for (const t of timelinesRes.data) {
    if (timelineSlugs.has(t.slug)) {
      issues.push({
        level: 'error',
        code: 'DUP_TIMELINE_SLUG',
        message: `Duplicate timeline slug: ${t.slug}`,
      });
    }
    timelineSlugs.add(t.slug);
    for (const e of t.entries) {
      for (const cid of e.linkedConceptIds) {
        if (!conceptMap.has(cid)) {
          issues.push({
            level: 'error',
            code: 'TIMELINE_UNKNOWN_CONCEPT',
            message: `Timeline entry ${e.id} references unknown concept ${cid}`,
          });
        }
      }
      for (const sid of e.sources) {
        if (!sourceMap.has(sid)) {
          issues.push({
            level: 'error',
            code: 'TIMELINE_UNKNOWN_SOURCE',
            message: `Timeline entry ${e.id} references unknown source ${sid}`,
          });
        }
      }
    }
  }

  // Challenges
  for (const ch of challengesRes.data) {
    for (const cid of ch.conceptIds) {
      if (!conceptMap.has(cid)) {
        issues.push({
          level: 'error',
          code: 'CHALLENGE_UNKNOWN_CONCEPT',
          message: `Challenge ${ch.id} references unknown concept ${cid}`,
        });
      }
    }
    for (const sid of ch.sources) {
      if (!sourceMap.has(sid)) {
        issues.push({
          level: 'error',
          code: 'CHALLENGE_UNKNOWN_SOURCE',
          message: `Challenge ${ch.id} references unknown source ${sid}`,
        });
      }
    }
  }

  return issues;
}
