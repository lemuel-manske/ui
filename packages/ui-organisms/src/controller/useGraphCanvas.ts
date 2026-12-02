import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { RefObject } from 'react';

import { getNodeDegrees, getVisibleEdges, getZoomBand, type GraphExplorerState } from '../domain';
import type { GraphNodeId, NodePosition } from '../domain';

interface UseGraphCanvasOptions {
  state: GraphExplorerState;

  nodeIds: GraphNodeId[];

  viewportRef: RefObject<{ width: number; height: number }>;
}

interface UseGraphCanvasResult {
  surfaceRef: RefObject<HTMLDivElement | null>;

  surfaceSize: { width: number; height: number };

  edges: ReturnType<typeof getVisibleEdges>;

  degrees: ReturnType<typeof getNodeDegrees>;

  zoomBand: ReturnType<typeof getZoomBand>;

  defaultTabStop: GraphNodeId | null;

  surfaceStyle: { transform: string };

  getPosition(nodeId: GraphNodeId): NodePosition;

  isTabStop(nodeId: GraphNodeId): boolean;
}

function useGraphCanvas(options: UseGraphCanvasOptions): UseGraphCanvasResult {
  const { nodeIds, state, viewportRef } = options;
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const previousFocusedIdRef = useRef(state.focusedId);
  const [surfaceSize, setSurfaceSize] = useState({ width: 0, height: 0 });
  const defaultTabStop = nodeIds[0] ?? null;

  useLayoutEffect(() => {
    const surface = surfaceRef.current;

    if (surface == null) {
      return;
    }

    const updateSize = () => {
      const size = { width: surface.clientWidth, height: surface.clientHeight };

      viewportRef.current = size;
      setSurfaceSize(size);
    };

    updateSize();

    const observer = new ResizeObserver(updateSize);

    observer.observe(surface);

    return () => observer.disconnect();
  }, [viewportRef]);

  useEffect(() => {
    const previous = previousFocusedIdRef.current;
    const targetId = state.focusedId;

    previousFocusedIdRef.current = targetId;

    if (previous == null || targetId == null || previous === targetId) {
      return;
    }

    surfaceRef.current
      ?.querySelector<HTMLButtonElement>(`[data-atlas-node-id="${CSS.escape(targetId)}"]`)
      ?.focus();
  }, [state.focusedId]);

  return {
    surfaceRef,
    surfaceSize,
    edges: getVisibleEdges(state),
    degrees: getNodeDegrees(state),
    zoomBand: getZoomBand(state),
    defaultTabStop,
    surfaceStyle: {
      transform: `scale(${state.camera.zoom}) translate(${-state.camera.center.x}px, ${-state.camera.center.y}px)`,
    },
    getPosition: (nodeId) => state.positions[nodeId] ?? { x: 0, y: 0, pinning: 'layout' },
    isTabStop: (nodeId) =>
      state.focusedId === nodeId || (state.focusedId == null && nodeId === defaultTabStop),
  };
}

export { useGraphCanvas };
export type { UseGraphCanvasOptions, UseGraphCanvasResult };
