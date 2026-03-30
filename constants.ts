
import { NetworkData } from './types';

export const INITIAL_NETWORK_DATA: NetworkData = {
  nodes: [
    { id: 'router1', label: 'Core Router 1', type: 'router' },
    { id: 'router2', label: 'Edge Router 2', type: 'router' },
    { id: 'switch1', label: 'Access Switch 1', type: 'switch' },
    { id: 'switch2', label: 'Access Switch 2', type: 'switch' },
    { id: 'switch3', label: 'DMZ Switch', type: 'switch' },
    { id: 'pc1', label: 'PC-01 (HR)', type: 'pc' },
    { id: 'pc2', label: 'PC-02 (HR)', type: 'pc' },
    { id: 'pc3', label: 'PC-03 (Dev)', type: 'pc' },
    { id: 'pc4', label: 'PC-04 (Dev)', type: 'pc' },
    { id: 'pc5', label: 'Web Server', type: 'pc' },
    { id: 'pc6', label: 'DB Server', type: 'pc' },
  ],
  links: [
    { source: 'router1', target: 'router2', weight: 10 },
    { source: 'router1', target: 'switch1', weight: 5 },
    { source: 'router1', target: 'switch2', weight: 5 },
    { source: 'router2', target: 'switch3', weight: 8 },
    { source: 'switch1', target: 'pc1', weight: 1 },
    { source: 'switch1', target: 'pc2', weight: 1 },
    { source: 'switch2', target: 'pc3', weight: 1 },
    { source: 'switch2', target: 'pc4', weight: 1 },
    { source: 'switch3', target: 'pc5', weight: 2 },
    { source: 'switch3', target: 'pc6', weight: 2 },
    { source: 'pc5', target: 'pc6', weight: 3 },
  ],
};
