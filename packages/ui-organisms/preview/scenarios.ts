import type {
  GraphExplorerAdapter,
  GraphNode,
  GraphRelationship,
  GraphRelationshipPage,
  GraphSearchPage,
  GraphSite,
} from '@lemuel-manske/organisms';

type PreviewScenario = 'archive' | 'branching' | 'chain' | 'isolated' | 'failure';

interface PreviewScenarioOption {
  /** Stable value used by the preview controls. */
  id: PreviewScenario;

  /** Label shown in the scenario selector. */
  label: string;
}

interface PreviewDataset {
  /** Every node that can appear in search or expansion. */
  nodes: GraphNode[];

  /** Relationships keyed by the node they expand from. */
  relationships: Record<string, GraphRelationship[]>;
}

interface AdapterBehavior {
  /** Delay used for relationship pages. @default 180 */
  relationshipDelayMs?: number;

  /** When true, every relationship request rejects. @default false */
  failRelationships?: boolean;
}

const previewScenarios: PreviewScenarioOption[] = [
  { id: 'archive', label: 'Archive' },
  { id: 'branching', label: 'Branching' },
  { id: 'chain', label: 'Chain' },
  { id: 'isolated', label: 'Isolated root' },
  { id: 'failure', label: 'Relationship failure' },
];

function createNode(
  id: string,
  title: string,
  type: string,
  description: string,
  metadata?: Record<string, string>,
): GraphNode {
  return { id, title, type, description, metadata };
}

function relate(parent: GraphNode, child: GraphNode, relation: string): GraphRelationship {
  return {
    edge: {
      id: `${parent.id}::${child.id}`,
      sourceId: parent.id,
      targetId: child.id,
      relation,
    },
    relatedNode: child,
    relatedEndpoint: 'target',
  };
}

const n3wth = createNode('n3wth.io', 'n3wth.io', 'site', 'Primary captured domain');
const n3wthAbout = createNode('n3wth.io/about', 'n3wth.io/about', 'path', 'About the archive');
const n3wthProjects = createNode(
  'n3wth.io/about/projects',
  'n3wth.io/about/projects',
  'path',
  'Projects maintained by the archive',
);
const n3wthBlog = createNode(
  'n3wth.io/blog',
  'n3wth.io/blog',
  'path',
  'Notes on capturing the web',
);
const n3wthTrees = createNode(
  'n3wth.io/blog/generative-trees',
  'n3wth.io/blog/generative-trees',
  'path',
  'Writing about generative branches',
);
const n3wthArt = createNode('n3wth.io/art', 'n3wth.io/art', 'path', 'Visual archive experiments');
const n3wthThinking = createNode(
  'n3wth.io/thinking',
  'n3wth.io/thinking',
  'path',
  'Working notes and references',
);

const aboutSnapshots = [
  createNode('n3wth.io/about#2026-11-18', '2026-11-18 · 09:14 UTC', 'snapshot', '200 OK · 640 KB', {
    status: '200 OK',
    hash: 'sha256:4a12e8…91bc',
    size: '640 KB',
  }),
  createNode('n3wth.io/about#2026-11-20', '2026-11-20 · 14:05 UTC', 'snapshot', '200 OK · 652 KB', {
    status: '200 OK',
    hash: 'sha256:7c31b0…42df',
    size: '652 KB',
  }),
  createNode('n3wth.io/about#2026-11-22', '2026-11-22 · 11:20 UTC', 'snapshot', '200 OK · 658 KB', {
    status: '200 OK',
    hash: 'sha256:1e90a4…88c1',
    size: '658 KB',
  }),
  createNode('n3wth.io/about#2026-11-24', '2026-11-24 · 16:40 UTC', 'snapshot', '200 OK · 674 KB', {
    status: '200 OK',
    hash: 'sha256:9f84c2…e10a',
    size: '674 KB',
  }),
];

const google = createNode('google.com', 'google.com', 'site', 'Captured after n3wth.io');
const googleSearch = createNode('google.com/search', 'google.com/search', 'path', 'Search page');
const googleDoodles = createNode(
  'google.com/doodles',
  'google.com/doodles',
  'path',
  'Doodle index',
);
const googleDoodles2026 = createNode(
  'google.com/doodles/2026',
  'google.com/doodles/2026',
  'path',
  'Doodles captured in 2026',
);
const duckduckgo = createNode(
  'duckduckgo.com',
  'duckduckgo.com',
  'site',
  'Captured after google.com',
);
const duckAbout = createNode('duckduckgo.com/about', 'duckduckgo.com/about', 'path', 'About page');
const duckPrivacy = createNode(
  'duckduckgo.com/privacy',
  'duckduckgo.com/privacy',
  'path',
  'Privacy statement',
);
const castellani = createNode('castellani.dev', 'castellani.dev', 'site', 'Archive design notes');
const castellaniAdr = createNode(
  'castellani.dev/docs/adr',
  'castellani.dev/docs/adr',
  'path',
  'Decision records',
);
const castellaniAdr0011 = createNode(
  'castellani.dev/docs/adr/0011',
  'castellani.dev/docs/adr/0011',
  'path',
  'Graph presentation decision',
);
const webrecorder = createNode(
  'webrecorder.net',
  'webrecorder.net',
  'site',
  'Replay tooling reference',
);
const webrecorderReplay = createNode(
  'webrecorder.net/replayweb.page',
  'webrecorder.net/replayweb.page',
  'path',
  'ReplayWeb.page documentation',
);
const ietf = createNode('ietf.org', 'ietf.org', 'site', 'Standards reference');
const ietfRfc = createNode(
  'ietf.org/rfc/rfc9110',
  'ietf.org/rfc/rfc9110',
  'path',
  'HTTP semantics',
);

const archiveSites: readonly GraphSite[] = [
  { id: n3wth.id, domain: n3wth.title, firstCaptureDate: '2026-11-18', pathCount: 6 },
  { id: google.id, domain: google.title, firstCaptureDate: '2026-11-19', pathCount: 3 },
  { id: duckduckgo.id, domain: duckduckgo.title, firstCaptureDate: '2026-11-20', pathCount: 2 },
  { id: castellani.id, domain: castellani.title, firstCaptureDate: '2026-11-21', pathCount: 2 },
  { id: webrecorder.id, domain: webrecorder.title, firstCaptureDate: '2026-11-22', pathCount: 1 },
  { id: ietf.id, domain: ietf.title, firstCaptureDate: '2026-11-24', pathCount: 1 },
];

const archiveDataset: PreviewDataset = {
  nodes: [
    n3wth,
    n3wthAbout,
    n3wthProjects,
    n3wthBlog,
    n3wthTrees,
    n3wthArt,
    n3wthThinking,
    ...aboutSnapshots,
    google,
    googleSearch,
    googleDoodles,
    googleDoodles2026,
    duckduckgo,
    duckAbout,
    duckPrivacy,
    castellani,
    castellaniAdr,
    castellaniAdr0011,
    webrecorder,
    webrecorderReplay,
    ietf,
    ietfRfc,
  ],
  relationships: {
    [n3wth.id]: [
      relate(n3wth, n3wthAbout, 'contains path'),
      relate(n3wth, n3wthBlog, 'contains path'),
      relate(n3wth, n3wthArt, 'contains path'),
      relate(n3wth, n3wthThinking, 'contains path'),
    ],
    [n3wthAbout.id]: [
      relate(n3wthAbout, n3wthProjects, 'contains path'),
      ...aboutSnapshots.map((snapshot) => relate(n3wthAbout, snapshot, 'captured')),
    ],
    [n3wthBlog.id]: [relate(n3wthBlog, n3wthTrees, 'contains path')],
    [google.id]: [
      relate(google, googleSearch, 'contains path'),
      relate(google, googleDoodles, 'contains path'),
    ],
    [googleDoodles.id]: [relate(googleDoodles, googleDoodles2026, 'contains path')],
    [duckduckgo.id]: [
      relate(duckduckgo, duckAbout, 'contains path'),
      relate(duckduckgo, duckPrivacy, 'contains path'),
    ],
    [castellani.id]: [relate(castellani, castellaniAdr, 'contains path')],
    [castellaniAdr.id]: [relate(castellaniAdr, castellaniAdr0011, 'contains path')],
    [webrecorder.id]: [relate(webrecorder, webrecorderReplay, 'contains path')],
    [ietf.id]: [relate(ietf, ietfRfc, 'contains path')],
  },
};

const atlas = createNode('atlas.dev', 'atlas.dev', 'site', 'Branching fixture');
const atlasDocs = createNode('atlas.dev/docs', 'atlas.dev/docs', 'path', 'Documentation');
const atlasAdr = createNode(
  'atlas.dev/docs/adr',
  'atlas.dev/docs/adr',
  'path',
  'Architecture decisions',
);
const atlasBlog = createNode('atlas.dev/blog', 'atlas.dev/blog', 'path', 'Archive notes');
const atlasLab = createNode('atlas.dev/lab', 'atlas.dev/lab', 'path', 'Generative experiments');

const branchingDataset: PreviewDataset = {
  nodes: [atlas, atlasDocs, atlasAdr, atlasBlog, atlasLab],
  relationships: {
    [atlas.id]: [
      relate(atlas, atlasDocs, 'contains path'),
      relate(atlas, atlasBlog, 'contains path'),
      relate(atlas, atlasLab, 'contains path'),
    ],
    [atlasDocs.id]: [relate(atlasDocs, atlasAdr, 'contains path')],
  },
};

const chainRoot = createNode('chain.archive', 'chain.archive', 'site', 'Chain fixture root');
const chainPath = createNode('chain.archive/about', 'chain.archive/about', 'path', 'Second level');
const chainLeaf = createNode(
  'chain.archive/about/projects',
  'chain.archive/about/projects',
  'path',
  'Third level',
);
const chainSnapshot = createNode(
  'chain.archive/about/projects#2026-11-24',
  '2026-11-24 · 16:40 UTC',
  'snapshot',
  '200 OK · 512 KB',
  {
    status: '200 OK',
    hash: 'sha256:62ab10…d101',
    size: '512 KB',
  },
);

const chainDataset: PreviewDataset = {
  nodes: [chainRoot, chainPath, chainLeaf, chainSnapshot],
  relationships: {
    [chainRoot.id]: [relate(chainRoot, chainPath, 'contains path')],
    [chainPath.id]: [relate(chainPath, chainLeaf, 'contains path')],
    [chainLeaf.id]: [relate(chainLeaf, chainSnapshot, 'captured')],
  },
};

const isolated = createNode('solo.archive', 'solo.archive', 'site', 'A root without relationships');
const isolatedDataset: PreviewDataset = { nodes: [isolated], relationships: {} };

function matchesQuery(node: GraphNode, query: string) {
  const fields = [node.title, node.type, node.description ?? ''];

  return fields.some((field) => field.toLowerCase().includes(query));
}

function pause(signal: AbortSignal, durationMs: number) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));

      return;
    }

    const handleAbort = () => {
      globalThis.clearTimeout(timer);
      signal.removeEventListener('abort', handleAbort);
      reject(new DOMException('Request aborted', 'AbortError'));
    };

    const timer = globalThis.setTimeout(() => {
      signal.removeEventListener('abort', handleAbort);
      resolve();
    }, durationMs);

    signal.addEventListener('abort', handleAbort, { once: true });
  });
}

function createAdapter(dataset: PreviewDataset, behavior: AdapterBehavior = {}) {
  const { failRelationships = false, relationshipDelayMs = 180 } = behavior;

  return {
    async search(query, options): Promise<GraphSearchPage> {
      await pause(options.signal, 120);

      const normalized = query.trim().toLowerCase();

      if (normalized === '') {
        return { items: [], hasMore: false, total: 0 };
      }

      const matches = dataset.nodes.filter((node) => matchesQuery(node, normalized));
      const items = matches.slice(0, options.limit);

      return { items, hasMore: matches.length > items.length, total: matches.length };
    },

    async getRelationships(nodeId, options): Promise<GraphRelationshipPage> {
      await pause(options.signal, relationshipDelayMs);

      if (failRelationships) {
        throw new Error(`The archive could not load relationships for ${nodeId}.`);
      }

      const items = dataset.relationships[nodeId] ?? [];
      const page = items.slice(0, options.limit);

      return { items: page, hasMore: items.length > page.length, total: items.length };
    },
  } satisfies GraphExplorerAdapter;
}

function createPreviewAdapter(scenario: PreviewScenario): GraphExplorerAdapter {
  switch (scenario) {
    case 'archive':
      return createAdapter(archiveDataset);

    case 'chain':
      return createAdapter(chainDataset);

    case 'isolated':
      return createAdapter(isolatedDataset);

    case 'failure':
      return createAdapter(branchingDataset, { failRelationships: true });

    case 'branching':
    default:
      return createAdapter(branchingDataset);
  }
}

export { archiveSites, createPreviewAdapter, previewScenarios };
export type { PreviewScenario };
