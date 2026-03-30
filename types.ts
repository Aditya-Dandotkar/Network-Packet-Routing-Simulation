import type { SimulationNodeDatum, SimulationLinkDatum } from 'd3-force';

export type NodeType = 'router' | 'switch' | 'pc';

export interface Node extends SimulationNodeDatum {
  id: string;
  label: string;
  type: NodeType;
  // FIX: Explicitly declare properties from SimulationNodeDatum to resolve TS errors.
  // These properties are added by the d3 simulation.
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface Link extends SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  weight: number;
}

export interface NetworkData {
  nodes: Node[];
  links: Link[];
}
