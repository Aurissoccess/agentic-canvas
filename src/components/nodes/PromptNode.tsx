import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Sparkles, MessageSquareText } from 'lucide-react';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export function PromptNode({ id, data }: { id: string; data: any }) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);

  const handleGenerate = () => {
    updateNodeData(id, { status: 'success' });
    useWorkflowStore.getState().edges
      .filter(e => e.source === id)
      .forEach(e => useWorkflowStore.getState().triggerNodeAction(e.target));
  };

  return (
    <div className="bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg w-72 overflow-hidden transition-all hover:shadow-xl group">
      <div className="bg-blue-50 dark:bg-blue-900/20 px-4 py-2 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
          <MessageSquareText size={16} />
          <span className="font-semibold text-xs uppercase tracking-wider">Prompt</span>
        </div>
      </div>
      
      <div className="p-4 pb-2">
        <textarea
          value={data.prompt || ''}
          onChange={(e) => updateNodeData(id, { prompt: e.target.value, status: 'idle' })}
          placeholder="Enter prompt or use AI..."
          className="w-full h-24 bg-transparent resize-none outline-none text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600 custom-scrollbar"
        />
      </div>

      <div className="px-4 pb-4">
        <button 
          onClick={handleGenerate}
          className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          <Sparkles size={16} />
          Generate Action
        </button>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-blue-500 border-2 border-white dark:border-[#1a1a1a]"
      />
    </div>
  );
}
