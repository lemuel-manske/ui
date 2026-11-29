import type {
  GraphExplorerAdapter,
  GraphNode,
  GraphRelationship,
  GraphRelationshipPage,
  GraphSearchPage,
} from '@lemuel-manske/organisms';

type VisualVariant = 'isolated' | 'single' | 'branching' | 'chain';

const domainNode: GraphNode = {
  id: 'n3wth.com',
  title: 'n3wth.com',
  type: 'domain',
  description: 'Primary captured domain',
};

const aboutNode: GraphNode = {
  id: 'n3wth.com/about',
  title: 'n3wth.com/about',
  type: 'page',
  description: 'About the archive',
};

const blogNode: GraphNode = {
  id: 'n3wth.com/blog',
  title: 'n3wth.com/blog',
  type: 'page',
  description: 'Notes on capturing the web',
};

const archiveNode: GraphNode = {
  id: 'n3wth.com/archive',
  title: 'n3wth.com/archive',
  type: 'page',
  description: 'Captured snapshots',
};

const projectsNode: GraphNode = {
  id: 'n3wth.com/about/projects',
  title: 'n3wth.com/about/projects',
  type: 'page',
  description: 'Projects maintained by the archive',
};

const duckduckgoNode: GraphNode = {
  id: 'duckduckgo.com',
  title: 'duckduckgo.com',
  type: 'domain',
  description: 'Captured after n3wth.com',
};

const searchNodes: GraphNode[] = [domainNode, aboutNode, blogNode, archiveNode, duckduckgoNode];

function relationship(
  id: string,
  sourceId: string,
  targetId: string,
  relatedNode: GraphNode,
): GraphRelationship {
  return {
    edge: { id, sourceId, targetId, relation: 'captured before' },
    relatedNode,
    relatedEndpoint: 'target',
  };
}

const rootRelationships: Record<string, GraphRelationship[]> = {
  isolated: [],
  single: [relationship('edge-root-about', domainNode.id, aboutNode.id, aboutNode)],
  branching: [
    relationship('edge-root-about', domainNode.id, aboutNode.id, aboutNode),
    relationship('edge-root-blog', domainNode.id, blogNode.id, blogNode),
    relationship('edge-root-archive', domainNode.id, archiveNode.id, archiveNode),
  ],
};

const aboutRelationships: Record<string, GraphRelationship[]> = {
  isolated: [],
  single: [],
  branching: [relationship('edge-about-projects', aboutNode.id, projectsNode.id, projectsNode)],
};

const chainRelationships: Record<string, GraphRelationship[]> = {
  [domainNode.id]: [relationship('edge-chain-about', domainNode.id, aboutNode.id, aboutNode)],
  [aboutNode.id]: [
    relationship('edge-chain-projects', aboutNode.id, projectsNode.id, projectsNode),
  ],
};

function createVisualAdapter(variant: VisualVariant): GraphExplorerAdapter {
  return {
    async search(query, options): Promise<GraphSearchPage> {
      const normalized = query.trim().toLowerCase();

      if (normalized === '') {
        return { items: [], hasMore: false };
      }

      const items = searchNodes
        .filter(
          (node) =>
            node.title.toLowerCase().includes(normalized) ||
            node.type.toLowerCase().includes(normalized),
        )
        .slice(0, options.limit);

      return { items, hasMore: false };
    },

    async getRelationships(nodeId, options): Promise<GraphRelationshipPage> {
      const items =
        variant === 'chain'
          ? (chainRelationships[nodeId] ?? [])
          : nodeId === domainNode.id
            ? (rootRelationships[variant] ?? [])
            : nodeId === aboutNode.id
              ? (aboutRelationships[variant] ?? [])
              : [];

      return { items: items.slice(0, options.limit), hasMore: false };
    },
  };
}

export { createVisualAdapter };
export type { VisualVariant };
