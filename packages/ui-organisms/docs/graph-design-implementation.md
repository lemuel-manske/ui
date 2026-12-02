# Atlas graph design implementation plan

Implement one milestone at a time. Use `npm run preview:atlas` from the repository root to review
each change in the browser. Edit the preview fixture or configuration in source when needed; keep
the preview free of configuration controls. The preview should exercise the same public
`GraphExplorer` API a host application would use.

The visual reference is the Stitch prototype at
`specs/graph-design/stitch_interactive_timeline_graph_explorer/castellani_timeline_explorer/code.html`,
alongside `specs/graph-design/UI_COMPOSITION_SPEC.md`. Those files are local design references.
`specs/graph-design/GRAPH_SPEC.md` still informs architecture, data integrity, and accessibility,
but its empty initial canvas and search-created root describe the earlier entry flow. For the new
archive flow, the site timeline is present on entry, the Explorer opens over it, and browser Back
and Forward replace the breadcrumb.

## 1. Ship the opening view: site timeline and Explorer modal

Start with the Explorer in 1a. Review it against the existing graph and preview fixtures before
building the site timeline in 1b. Site drill-down, search navigation, and route handling are later
milestones.

### 1a. Make Explorer a compact glass pill

1. **Add configurable size to the shared Explorer.** Define `ExplorerSize` in
   `packages/ui-components/src/explorer/options.ts` using the shared design-token size options.
   Add and document an optional `size` prop: `small`, `medium`, or `large`. Default to `medium`
   and preserve the current appearance when `size` is omitted. Use design tokens for pill height,
   padding, and icon scale. Check the input and icon wrappers as well as the outer pill: reducing
   only its `min-height` will not make it smaller if its children still set the height. Keep the
   input text readable and preserve the clear and close buttons' touch targets. Width belongs to
   the container; `size` does not set it.
2. **Keep the pill and results as the only visible surfaces.** In Atlas, start with `size="small"`
   and center the pill in a width-constrained container with viewport gutters. Apply transparency,
   a subtle border, and blur to the pill itself using the existing glass tokens. The graph should
   be visible through it while the placeholder, typed text, and icons remain readable. Keep
   results aligned directly below the pill. The current results popover is absolutely positioned;
   make sure the modal wrapper does not clip it. If necessary, add an opt-in in-flow results
   layout for the modal, leaving the existing inline Explorer dropdown as the default. Bound the
   results height and allow long lists to scroll, including on short viewports.
3. **Make the background inert with an invisible modal wrapper.** Atlas owns open state. Reuse the
   native modal behavior in the shared `Dialog` or its `useDialog` hook. The default `Dialog`
   renders a heading, a card, and a separate close button; the Explorer presentation needs an
   accessible dialog name without any of that visible chrome. Keep the wrapper and backdrop
   transparent. Any changes to shared dialog presentation must be opt-in. Keep the graph mounted
   and visible while the modal is open, with no pointer or keyboard interaction reaching it.
4. **Wire focus and dismissal.** Open Explorer on entry and focus the search input. Provide a
   compact **Close Explorer** action in the pill, distinguishable from **Clear search**. One
   Escape press closes the modal whether or not results are visible. The shared Explorer
   currently consumes Escape while results are open; let the modal presentation defer Escape to
   native dialog cancellation. Keep Escape-to-dismiss-results behavior for inline Explorer
   callers. On dismissal, restore graph interaction and move focus to the small **Explorer**
   reopen button. Reopening focuses the input again. Keep search loading, empty results, keyboard
   selection, and pointer selection in the shared Explorer.
5. **Review the preview before proceeding.** Run `npm run preview:atlas`. Compare the small pill
   with the unchanged medium default, then check the empty pill, loading and no-match states,
   visible results, and the dismissed view. On desktop and narrow viewports, verify that results
   stay reachable, the pill reads clearly over graph content, and the background cannot be
   clicked or reached with Tab until the modal closes. Verify that a single Escape closes
   Explorer with and without results visible, and check focus after close and reopen. Stop for
   visual approval before moving to the site timeline.

**Start in:** `packages/ui-components/src/explorer/` for size and search presentation, and
`packages/ui-organisms/src/view/GraphExplorer.tsx` for modal composition. Import shared primitives
through `packages/ui-organisms/src/view/primitives.ts`. Keep headings, outer cards, backdrop
dimming, archive counts, quick jumps, and a **Jump** button out of this pass.

### 1b. Load and draw the site overview

1. Add a way for the host to supply a site overview through the public Atlas API. Start with
   deterministic records in `preview/scenarios.ts`. Each site needs a stable ID, a domain label,
   and its first capture date. The overview must load independently of the search query; the
   current `search()` result limit must not determine which sites appear in the timeline.
2. Sort sites by first capture date, oldest first. Use the stable ID to break date ties. Place
   the sites at increasing horizontal positions, with gentle vertical variation around the
   centerline. Use the Stitch preview's rhythm as the visual reference. Keep placement in the
   layout layer; the view renders its output.
3. Follow `renderSitesGraph()` in the Stitch `code.html`: connect each pair of neighboring sites
   with a gentle cubic Bézier segment. In the prototype, both control points use the midpoint
   between the sites' horizontal coordinates, and each keeps the height of its corresponding
   endpoint. This lets the timeline rise, dip, or flatten as it moves left to right without
   looping or forcing the whole overview into a single S shape. These segments are the
   chronological guide; relationship edges still come from adapter data. With one site, center
   it; with no sites, show no spine.
4. Show the domain and first capture date at each site. Start the preview with the Stitch
   fixture order: `n3wth.io`, `google.com`, `duckduckgo.com`, `castellani.dev`,
   `webrecorder.net`, `ietf.org`. Keep the overview visible before anyone types or selects a
   result. Use the Castellani theme already wired into the preview.
5. Add the short branch hints shown in Stitch. Each domain gets one hint per captured path
   node in its radial subgraph, up to four: zero paths means no hints, and four or more paths
   means four hints. Count nested paths, but exclude the domain hub and individual snapshots.
   Supply the count with the overview data so rendering hints does not fetch every subgraph.
   Draw quiet curved strokes from the site marker with small hollow tips, thinner and dimmer
   than the timeline. Keep the hints decorative: no labels, focus stops, click targets, or
   entries in the graph's node and edge data.

**Start in:** `src/view/GraphExplorer.tsx`, `src/view/GraphCanvas.tsx`, `src/services/`, and
`preview/scenarios.ts`. The current `src/services/horizontalLayout.ts` spaces expansions in
columns; the chronological overview needs its own layout.

**Review before proceeding:** On a fresh load, verify that the site timeline is already visible
behind the open Explorer pill. Check readability where the timeline crosses behind the pill.
After dismissing Explorer, verify that the graph is interactive and fills the stage. Compare
sites with zero, fewer than four, and more than four paths to confirm that the hints reflect the
subgraphs without crowding neighboring labels.

## 2. Open the radial page graph from a site

1. Make a site node activatable by pointer and keyboard. Activation opens that site's subgraph;
   moving keyboard focus alone does not navigate or fetch paths. Replace the overview with the
   site view and keep the chosen domain at its center.
2. Fetch captured paths for the chosen site through the adapter. Give the preview a site with
   multiple direct paths and at least one nested path. Place direct paths around the domain and
   place nested paths farther outward, connected to their actual parent path. Start from
   `src/services/radialLayout.ts`. Anchor every edge to the positions of its actual endpoints.
3. Reuse `createGenerativePath` from `@lemuel-manske/utils` for page edges. Tune its `bend` to
   give each wire a single hanging arc. Bend is measured perpendicular to the segment, so flipping
   endpoint direction also flips the arc. Keep the sag visually consistent on both sides of the
   hub. Tune this against the preview before deciding on a bend value.
4. Give the overview spine and the radial wires separate stroke widths. Make both visibly heavier
   than the current `1.1` graph edge stroke, with the spine readable behind the open modal.
   Compare at normal and reduced zoom before settling on values.

**Start in:** `src/services/radialLayout.ts`, `src/controller/useGraphEdge.ts`,
`src/view/GraphEdge.tsx`, and `src/view/GraphExplorer.module.css`.

**Done when:** Selecting a site shows that site and its real captured paths; the domain remains
centered, a nested path connects to its parent, and the wires have a readable hanging arc. Check
paths on both sides of the center. Check that quickly switching sites cannot show paths from the
previous site after the new view opens.

### Transition from the timeline to the radial graph

1. **Keep the selected site visible.** Use its stable ID to match the timeline marker to the radial
   hub. On activation, fade the timeline curves and other sites while keeping the selected marker
   and its domain label visible. Move that marker to the center in 2D and grow its ring slightly
   as it becomes the hub. Keep the label attached to the marker throughout. Start without zoom.
2. **Draw the wires outward from the hub.** As the hub settles, reveal the actual path edges along
   their curves, from parent to child. Reveal each path marker and label as its wire reaches it.
   Let sibling reveals overlap so the duration does not grow with the number of paths. Aim for
   about 400 ms total when the path data is ready; tune this in the preview.
3. **Handle pending data and interruptions.** If paths are still loading, let the marker reach the
   center and hold there. Reveal the wires once the current site's data arrives. If the user
   navigates again before the transition finishes, cancel the old transition and discard stale
   data rather than animating paths into the new destination.
4. **Support reduced motion and browser Back.** With reduced motion, render the destination without
   movement or a staged reveal. When browser navigation lands in milestone 4, reverse the
   transition on Back from the radial view to the overview: fade the radial paths and return the
   same marker to its position on the timeline.

**Visual review:** Activate a site near either end of the timeline. You should be able to follow
its marker and label to the center without losing sight of it. Also check a slow adapter response,
an interrupted transition, and reduced motion.

## 3. Connect Explorer results to graph navigation

1. Selecting a site result should call the same navigation action as activating its overview
   node. Close the Explorer and move focus into the destination graph.
2. Selecting a path result should use its owning site ID to open that site's radial view and
   focus or highlight the matching path once it is available. A result may refer to a nested path;
   identify it by its stable ID, not by searching the rendered labels. Keep the site as the hub.
3. Keep result selection working by pointer and keyboard through the existing `Explorer`
   behavior. An empty or unmatched query should not navigate. Keep the snapshot timeline, listing,
   and replay action for a separate milestone.

**Done when:** Search and graph activation reach the same site view, and a path search lands on
the right path without turning that path into the root. Verify the modal closes after selection
and focus goes to the destination rather than a control behind the old modal.

## 4. Connect browser Back and Forward

1. Keep the browser history integration in the host, with Atlas exposing navigation through its
   public API. Wire it in the preview as a host example. Represent the overview, a site, and a
   focused path with stable identifiers so the host can restore a destination.
2. Push one entry per successful user navigation to a different destination. Restore the
   destination on `popstate` without pushing another entry. If the host makes destinations
   addressable by URL, initialize from that same route on reload.
3. Keep the modal, query typing, keyboard focus, and camera gestures out of browser history.
   Use browser Back and Forward rather than a breadcrumb or an in-graph back button.

**Done when:** Starting at the overview, navigate to a site and then a path. Back returns to the
site and then the overview; Forward retraces both steps. Opening and closing Explorer between
those actions does not add a stop.

## Verification for each milestone

- Smoke-test the preview with realistic archive fixtures and review the relevant state before
  starting the next milestone.
- Exercise observable behavior through the public API and browser interactions. Use semantic
  Playwright assertions for accessible names, visibility, focus, and navigation; inspect the
  stroke, curve, and glass styling manually in the preview.
- Keep data and layout logic below the view, preserve the package's layer boundaries, and pass
  the organisms lint and type checks.
