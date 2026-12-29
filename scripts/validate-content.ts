import fs from 'node:fs';
import path from 'node:path';
import { validateKnowledgeDataset } from '../src/lib/validation/schemas.ts';

const dataDir = path.resolve(process.cwd(), 'src/data');

function readJson(file: string): unknown {
  const fullPath = path.join(dataDir, file);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

const dataset = {
  domains: readJson('domains.json'),
  sources: readJson('sources.json'),
  concepts: readJson('concepts.json'),
  relationships: readJson('relationships.json'),
  learningPaths: readJson('learningPaths.json'),
  timelines: readJson('timelines.json'),
  challenges: readJson('challenges.json'),
};

const issues = validateKnowledgeDataset(dataset);
const errors = issues.filter((i) => i.level === 'error');
const warnings = issues.filter((i) => i.level === 'warning');

const counts = {
  domains: Array.isArray(dataset.domains) ? dataset.domains.length : 0,
  sources: Array.isArray(dataset.sources) ? dataset.sources.length : 0,
  concepts: Array.isArray(dataset.concepts) ? dataset.concepts.length : 0,
  relationships: Array.isArray(dataset.relationships) ? dataset.relationships.length : 0,
  learningPaths: Array.isArray(dataset.learningPaths) ? dataset.learningPaths.length : 0,
  timelines: Array.isArray(dataset.timelines) ? dataset.timelines.length : 0,
  challenges: Array.isArray(dataset.challenges) ? dataset.challenges.length : 0,
};

console.log('Knowverse Content Audit:', counts);

for (const w of warnings) {
  console.warn(`[WARN] ${w.code}: ${w.message}`);
}

if (errors.length > 0) {
  for (const e of errors) {
    console.error(`[ERROR] ${e.code}: ${e.message}`);
  }
  process.exit(1);
}

console.log('Content validation PASSED with 0 errors.');
