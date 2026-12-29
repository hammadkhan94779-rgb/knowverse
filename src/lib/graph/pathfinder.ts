import type { KnowledgeRelationship } from '../../types/knowledge';

export interface PathHop {
  relationship: KnowledgeRelationship;
  fromId: string;
  toId: string;
  direction: 'outgoing' | 'incoming';
}

export interface ShortestPathResult {
  conceptIds: string[];
  hops: PathHop[];
}

/**
 * Finds the shortest verified undirected path between two concepts using BFS.
 * Never invents edges; traverses only published relationship records.
 */
export function findShortestPath(
  startId: string,
  endId: string,
  relationships: KnowledgeRelationship[],
): ShortestPathResult | null {
  if (!startId || !endId || startId === endId) return null;

  const adj = new Map<string, { neighborId: string; hop: PathHop }[]>();
  const addEdge = (a: string, b: string, hop: PathHop) => {
    const list = adj.get(a);
    if (list) list.push({ neighborId: b, hop });
    else adj.set(a, [{ neighborId: b, hop }]);
  };

  for (const r of relationships) {
    addEdge(r.sourceConceptId, r.targetConceptId, {
      relationship: r,
      fromId: r.sourceConceptId,
      toId: r.targetConceptId,
      direction: 'outgoing',
    });
    addEdge(r.targetConceptId, r.sourceConceptId, {
      relationship: r,
      fromId: r.targetConceptId,
      toId: r.sourceConceptId,
      direction: 'incoming',
    });
  }

  const visited = new Set<string>([startId]);
  const parent = new Map<string, { prevId: string; hop: PathHop }>();
  const queue: string[] = [startId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === endId) break;
    const neighbors = adj.get(current) ?? [];
    for (const { neighborId, hop } of neighbors) {
      if (visited.has(neighborId)) continue;
      visited.add(neighborId);
      parent.set(neighborId, { prevId: current, hop });
      queue.push(neighborId);
    }
  }

  if (!visited.has(endId)) return null;

  const conceptIds: string[] = [];
  const hops: PathHop[] = [];
  let cursor: string | undefined = endId;
  while (cursor && cursor !== startId) {
    conceptIds.unshift(cursor);
    const p = parent.get(cursor);
    if (!p) break;
    hops.unshift(p.hop);
    cursor = p.prevId;
  }
  conceptIds.unshift(startId);

  return { conceptIds, hops };
}

/**
 * Returns all concept IDs within `maxDepth` hops of `centerId`.
 */
export function getNeighborhoodIds(
  centerId: string,
  maxDepth: number,
  relationships: KnowledgeRelationship[],
): Set<string> {
  const visited = new Set<string>([centerId]);
  let frontier: string[] = [centerId];

  for (let depth = 0; depth < maxDepth; depth++) {
    const next: string[] = [];
    for (const r of relationships) {
      if (frontier.includes(r.sourceConceptId) && !visited.has(r.targetConceptId)) {
        visited.add(r.targetConceptId);
        next.push(r.targetConceptId);
      }
      if (frontier.includes(r.targetConceptId) && !visited.has(r.sourceConceptId)) {
        visited.add(r.sourceConceptId);
        next.push(r.sourceConceptId);
      }
    }
    frontier = next;
    if (frontier.length === 0) break;
  }

  return visited;
}
