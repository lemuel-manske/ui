import type {
  GraphExplorerAdapter,
  GraphNode,
  GraphRelationship,
  GraphRelationshipPage,
  GraphSearchPage,
} from '@lemuel-manske/organisms';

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

const relationships: Record<string, GraphRelationship[]> = {
  'n3wth.com': [
    {
      edge: {
        id: 'edge-root-about',
        sourceId: domainNode.id,
        targetId: aboutNode.id,
        relation: 'captured before',
      },
      relatedNode: aboutNode,
      relatedEndpoint: 'target',
    },
    {
      edge: {
        id: 'edge-root-blog',
        sourceId: domainNode.id,
        targetId: blogNode.id,
        relation: 'captured before',
      },
      relatedNode: blogNode,
      relatedEndpoint: 'target',
    },
    {
      edge: {
        id: 'edge-root-archive',
        sourceId: domainNode.id,
        targetId: archiveNode.id,
        relation: 'captured before',
      },
      relatedNode: archiveNode,
      relatedEndpoint: 'target',
    },
  ],

  'n3wth.com/about': [
    {
      edge: {
        id: 'edge-about-projects',
        sourceId: aboutNode.id,
        targetId: projectsNode.id,
        relation: 'contains',
      },
      relatedNode: projectsNode,
      relatedEndpoint: 'target',
    },
  ],

  'n3wth.com/blog': [],

  'n3wth.com/archive': [],

  'duckduckgo.com': [],
};

const visualAdapter: GraphExplorerAdapter = {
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
    const items = (relationships[nodeId] ?? []).slice(0, options.limit);

    return { items, hasMore: false };
  },
};

export { visualAdapter };
