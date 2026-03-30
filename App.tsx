import React, { useState, useMemo, useEffect } from 'react';
import { NetworkGraph } from './components/NetworkGraph';
import { INITIAL_NETWORK_DATA } from './constants';
import { NetworkData } from './types';
import { findMinimumSpanningTree } from './utils/spanningTree';
import { findShortestPath, ShortestPathResult } from './utils/dijkstra';

const App: React.FC = () => {
  const [networkData] = useState<NetworkData>(INITIAL_NETWORK_DATA);
  const [showSpanningTree, setShowSpanningTree] = useState<boolean>(false);
  const [sourceNode, setSourceNode] = useState<string>('');
  const [destNode, setDestNode] = useState<string>('');
  const [shortestPath, setShortestPath] = useState<ShortestPathResult | null>(null);

  // Simulation state
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStep, setSimulationStep] = useState(0); // integer for node, float for transit
  const [statusMessage, setStatusMessage] = useState('');

  const mstLinks = useMemo(() => {
    return findMinimumSpanningTree(networkData.nodes, networkData.links);
  }, [networkData]);

  const handleFindPath = () => {
    if (sourceNode && destNode && sourceNode !== destNode) {
      handleResetSimulation(); // Reset any previous simulation
      const result = findShortestPath(networkData.nodes, mstLinks, sourceNode, destNode);
      setShortestPath(result);
    }
  };

  const handleClearPath = () => {
    setSourceNode('');
    setDestNode('');
    setShortestPath(null);
    handleResetSimulation();
  };
  
  const toggleSpanningTree = () => {
      const newShowState = !showSpanningTree;
      setShowSpanningTree(newShowState);
      if (!newShowState) {
          handleClearPath();
      }
  }

  const handleStartSimulation = () => {
    if (!shortestPath) return;
    setIsSimulating(true);
    setSimulationStep(0);
  };

  const handleResetSimulation = () => {
    setIsSimulating(false);
    setSimulationStep(0);
    setStatusMessage('');
  };

  // Main simulation logic effect
  useEffect(() => {
    if (!isSimulating || !shortestPath) {
      return;
    }

    // Check for end of simulation
    if (simulationStep >= shortestPath.path.length -1) {
      const lastNodeId = shortestPath.path[shortestPath.path.length - 1];
      setStatusMessage(`Transmission Complete! Packet arrived at ${lastNodeId}.`);
      // Use a timeout to allow the final node arrival to be seen
      const timer = setTimeout(() => {
        setIsSimulating(false);
      }, 1500);
      return () => clearTimeout(timer);
    }

    const isAtNode = simulationStep % 1 === 0;

    if (isAtNode) {
      // Phase 1: Paused at a node
      const currentNodeId = shortestPath.path[simulationStep];
      const nextNodeId = shortestPath.path[simulationStep + 1];
      setStatusMessage(`Packet at ${currentNodeId}. Routing to ${nextNodeId}...`);
      
      const timer = setTimeout(() => {
        setSimulationStep(step => step + 0.5); // Start transmission
      }, 1500); // Wait 1.5s at node

      return () => clearTimeout(timer);

    } else {
      // Phase 2: Transmitting between nodes
      const currentIndex = Math.floor(simulationStep);
      const sourceId = shortestPath.path[currentIndex];
      const targetId = shortestPath.path[currentIndex + 1];
      const link = mstLinks.find(l => {
          const s = typeof l.source === 'string' ? l.source : l.source.id;
          const t = typeof l.target === 'string' ? l.target : l.target.id;
          return (s === sourceId && t === targetId) || (s === targetId && t === sourceId);
      });
      setStatusMessage(`Transmitting from ${sourceId} to ${targetId} (Cost: ${link?.weight})...`);

      const timer = setTimeout(() => {
        setSimulationStep(step => Math.ceil(step)); // Arrive at next node
      }, 2000); // 2s travel time

      return () => clearTimeout(timer);
    }

  }, [isSimulating, simulationStep, shortestPath, mstLinks]);


  return (
    <main className="bg-gray-900 text-gray-100 min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-7xl text-center mb-4">
        <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
          Network Topology Visualizer
        </h1>
        <p className="mt-2 text-lg text-gray-400">
          An interactive simulation of a computer network with weighted communication links.
        </p>
      </div>

      <div className="w-full max-w-7xl flex items-center justify-center mb-4">
        <button
          onClick={toggleSpanningTree}
          className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75 transition-colors duration-200"
          aria-pressed={showSpanningTree}
        >
          {showSpanningTree ? 'Show Full Network' : 'Calculate Spanning Tree'}
        </button>
      </div>

      {showSpanningTree && (
        <div className="w-full max-w-4xl mb-4 p-4 bg-gray-800 border border-gray-700 rounded-lg">
          <h3 className="text-lg font-semibold text-indigo-400 mb-3">Find Shortest Path (Dijkstra's Algorithm)</h3>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <select
              value={sourceNode}
              onChange={(e) => setSourceNode(e.target.value)}
              disabled={isSimulating}
              className="bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50"
              aria-label="Select source node"
            >
              <option value="">-- Select Source --</option>
              {networkData.nodes.map(node => (
                <option key={node.id} value={node.id}>{node.label}</option>
              ))}
            </select>
            <select
              value={destNode}
              onChange={(e) => setDestNode(e.target.value)}
              disabled={isSimulating}
              className="bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50"
              aria-label="Select destination node"
            >
              <option value="">-- Select Destination --</option>
              {networkData.nodes.map(node => (
                <option key={node.id} value={node.id}>{node.label}</option>
              ))}
            </select>
            <button
              onClick={handleFindPath}
              disabled={!sourceNode || !destNode || sourceNode === destNode || isSimulating}
              className="px-5 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-75 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors duration-200"
            >
              Find Path
            </button>
            <button
              onClick={handleClearPath}
              disabled={isSimulating}
              className="px-5 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-75 disabled:opacity-50 transition-colors duration-200"
            >
              Clear Path
            </button>
          </div>
          {shortestPath && (
            <div className="mt-4 text-center bg-gray-700 p-3 rounded-lg">
               {!isSimulating && (
                 <>
                    <p><strong className="text-green-400">Shortest Path Cost:</strong> {shortestPath.cost}</p>
                    <p className="text-sm text-gray-300 break-words"><strong className="text-green-400">Path:</strong> {shortestPath.path.join(' → ')}</p>
                 </>
               )}
               {statusMessage && (
                  <p className="font-mono text-amber-300">{statusMessage}</p>
               )}
              <div className="mt-3 flex justify-center gap-4">
                 <button onClick={handleStartSimulation} disabled={isSimulating} className="px-5 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow-md hover:bg-sky-600 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors duration-200">
                    Simulate Packet Transmission
                 </button>
                 <button onClick={handleResetSimulation} disabled={!isSimulating} className="px-5 py-2 bg-yellow-500 text-gray-900 font-semibold rounded-lg shadow-md hover:bg-yellow-600 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors duration-200">
                    Reset Simulation
                 </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="w-full max-w-7xl h-[65vh] bg-gray-800 border border-gray-700 rounded-lg shadow-2xl overflow-hidden">
        <NetworkGraph 
            data={networkData} 
            showSpanningTree={showSpanningTree} 
            shortestPath={shortestPath} 
            isSimulating={isSimulating}
            simulationStep={simulationStep}
        />
      </div>

      {showSpanningTree && (
        <div className="w-full max-w-4xl mt-6 p-4 bg-gray-800 border border-gray-700 rounded-lg text-left transition-opacity duration-300 animate-fade-in">
          <h2 className="text-xl font-bold text-indigo-400 mb-2">Spanning Tree & Shortest Path Explained</h2>
          <p className="text-gray-300">
            The visualization now shows a <strong className="text-white">Minimum Spanning Tree (MST)</strong>. This is a loop-free subset of connections linking all devices. Dijkstra's algorithm then runs on this tree to find the most efficient path based on link weights (costs).
          </p>
          <p className="mt-2 text-gray-300">
            In real-world networks, <strong className="text-white">STP</strong> prevents broadcast storms by blocking redundant links. Routing protocols (like OSPF, which uses Dijkstra's) then calculate the best data paths across the active, loop-free topology.
          </p>
        </div>
      )}

      <footer className="mt-6 text-gray-500 text-sm">
        <p>Drag nodes to rearrange the network layout. Use the mouse wheel to zoom.</p>
      </footer>
    </main>
  );
};

export default App;