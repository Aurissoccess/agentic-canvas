import { create } from 'zustand';
import {
  Connection,
  Edge,
  EdgeChange,
  Node,
  NodeChange,
  addEdge,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
  applyNodeChanges,
  applyEdgeChanges,
} from '@xyflow/react';

export type NodeData = {
  label?: string;
  prompt?: string;
  imageUrl?: string;
  videoUrl?: string;
  status?: 'idle' | 'loading' | 'success' | 'error';
  error?: string;
};

export type AppNode = Node<NodeData, string | undefined>;

export type WorkflowState = {
  nodes: AppNode[];
  edges: Edge[];
  selectedLlm: string;
  selectedImageGen: string;
  selectedVideoGen: string;
  onNodesChange: OnNodesChange<AppNode>;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  setNodes: (nodes: AppNode[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (node: AppNode) => void;
  updateNodeData: (id: string, data: Partial<NodeData>) => void;
  triggerNodeAction: (nodeId: string) => Promise<void>;
  setSelectedLlm: (val: string) => void;
  setSelectedImageGen: (val: string) => void;
  setSelectedVideoGen: (val: string) => void;
};

const initialNodes: AppNode[] = [
  {
    id: 'initial-prompt-1',
    type: 'promptNode',
    position: { x: 250, y: 150 },
    data: { prompt: '', status: 'idle' },
  },
];

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: initialNodes,
  edges: [],
  selectedLlm: 'gemini-3-flash-preview',
  selectedImageGen: 'mock',
  selectedVideoGen: 'mock',
  setSelectedLlm: (val) => set({ selectedLlm: val }),
  setSelectedImageGen: (val) => set({ selectedImageGen: val }),
  setSelectedVideoGen: (val) => set({ selectedVideoGen: val }),
  onNodesChange: (changes: NodeChange<AppNode>[]) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },
  onEdgesChange: (changes: EdgeChange[]) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },
  onConnect: (connection: Connection) => {
    set({
      edges: addEdge(connection, get().edges),
    });
    
    // Automatically trigger the target node if the source is successful
    const { nodes } = get();
    const sourceNode = nodes.find(n => n.id === connection.source);
    if (sourceNode && sourceNode.data.status === 'success') {
      get().triggerNodeAction(connection.target);
    }
  },
  setNodes: (nodes: AppNode[]) => {
    set({ nodes });
  },
  setEdges: (edges: Edge[]) => {
    set({ edges });
  },
  addNode: (node: AppNode) => {
    set({ nodes: [...get().nodes, node] });
  },
  updateNodeData: (id: string, data: Partial<NodeData>) => {
    set({
      nodes: get().nodes.map((node) => {
        if (node.id === id) {
          return { ...node, data: { ...node.data, ...data } };
        }
        return node;
      }),
    });
  },
  triggerNodeAction: async (nodeId: string) => {
    const { nodes, edges, updateNodeData } = get();
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    // Get input edges to this node
    const inputEdges = edges.filter(e => e.target === nodeId);
    const sourceNodes = inputEdges.map(e => nodes.find(n => n.id === e.source)).filter(Boolean) as AppNode[];

    try {
      updateNodeData(nodeId, { status: 'loading', error: undefined });

      if (node.type === 'imageNode') {
        // Image node needs a prompt from a source PromptNode
        const promptNode = sourceNodes.find(n => n.type === 'promptNode');
        if (!promptNode || !promptNode.data.prompt) {
          throw new Error('Connect a prompt node with text first');
        }

        const apiKeys = {
          geminiKey: localStorage.getItem('geminiKey') || '',
          openaiKey: localStorage.getItem('openaiKey') || '',
          anthropicKey: localStorage.getItem('anthropicKey') || '',
          klingAccessKey: localStorage.getItem('klingAccessKey') || '',
          klingSecretKey: localStorage.getItem('klingSecretKey') || ''
        };

        // If user typed a refinement prompt, append it
        let finalPrompt = promptNode.data.prompt;
        if (node.data.refinePrompt) {
          finalPrompt += `. Refinements/Adjustments: ${node.data.refinePrompt}`;
        }

        const res = await fetch('/api/generate/image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            prompt: finalPrompt, 
            model: get().selectedImageGen, 
            apiKeys,
            aspectRatio: node.data.aspectRatio || '1:1',
            quality: node.data.quality || 'standard'
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        updateNodeData(nodeId, { status: 'success', imageUrl: data.imageUrl });
        
        // Trigger connected nodes
        const outEdges = get().edges.filter(e => e.source === nodeId);
        outEdges.forEach(e => get().triggerNodeAction(e.target));
        
      } else if (node.type === 'videoNode') {
        // Video node needs an image from a source ImageNode
        const imageNode = sourceNodes.find(n => n.type === 'imageNode' || n.type === 'mergeNode');
        if (!imageNode || !imageNode.data.imageUrl) {
          throw new Error('Connect an image node with an image first');
        }

        const apiKeys = {
          geminiKey: localStorage.getItem('geminiKey') || '',
          openaiKey: localStorage.getItem('openaiKey') || '',
          anthropicKey: localStorage.getItem('anthropicKey') || '',
          klingAccessKey: localStorage.getItem('klingAccessKey') || '',
          klingSecretKey: localStorage.getItem('klingSecretKey') || ''
        };

        const res = await fetch('/api/generate/video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            imageUrl: imageNode.data.imageUrl, 
            model: get().selectedVideoGen, 
            apiKeys,
            quality: node.data.quality || 'standard',
            duration: node.data.duration || '5'
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        updateNodeData(nodeId, { status: 'success', videoUrl: data.videoUrl });
        
      } else if (node.type === 'mergeNode') {
        // Merge node needs two images
        if (sourceNodes.length < 2) {
          throw new Error('Connect two image nodes to merge');
        }
        
        // Mock merge logic
        await new Promise(resolve => setTimeout(resolve, 2000));
        const mockImageUrl = `https://picsum.photos/seed/${Math.floor(Math.random()*1000)}/512/512`;
        updateNodeData(nodeId, { status: 'success', imageUrl: mockImageUrl });
        
        // Trigger connected nodes
        const outEdges = get().edges.filter(e => e.source === nodeId);
        outEdges.forEach(e => get().triggerNodeAction(e.target));
      }

    } catch (error: any) {
      updateNodeData(nodeId, { status: 'error', error: error.message });
    }
  }
}));
