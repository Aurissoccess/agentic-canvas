import React, { useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Image as ImageIcon, Loader2, AlertCircle, Download, Sparkles, Settings2 } from 'lucide-react';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export function ImageNode({ id, data }: { id: string; data: any }) {
  const updateNodeData = useWorkflowStore(state => state.updateNodeData);
  const triggerNodeAction = useWorkflowStore(state => state.triggerNodeAction);
  const [showSettings, setShowSettings] = useState(false);

  const handleRefine = () => {
    if (!data.refinePrompt?.trim()) return;
    triggerNodeAction(id);
  };

  const quality = data.quality || 'standard';
  const aspectRatio = data.aspectRatio || '1:1';

  return (
    <div className="bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg w-72 overflow-hidden transition-all hover:shadow-xl group">
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-purple-500 border-2 border-white dark:border-[#1a1a1a]"
      />
      
      <div className="bg-purple-50 dark:bg-purple-900/20 px-4 py-2 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
          <ImageIcon size={16} />
          <span className="font-semibold text-xs uppercase tracking-wider">Image</span>
        </div>
        
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`p-1 rounded transition-colors ${showSettings ? 'text-purple-500 bg-purple-100 dark:bg-purple-900/40' : 'text-gray-400 hover:text-purple-500'}`}
            title="Settings"
          >
            <Settings2 size={14} />
          </button>
          {data.status === 'success' && data.imageUrl && (
            <button className="text-gray-400 hover:text-purple-500 p-1 rounded transition-colors" title="Download">
              <Download size={14} />
            </button>
          )}
        </div>
      </div>
      
      {showSettings && (
        <div className="px-4 py-3 bg-gray-50 dark:bg-[#0a0a0a] border-b border-gray-200 dark:border-gray-800 flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-semibold text-gray-500">Quality</label>
            <select 
              value={quality}
              onChange={(e) => updateNodeData(id, { quality: e.target.value })}
              className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-700 rounded text-xs py-1 px-2 outline-none focus:border-purple-500"
            >
              <option value="standard">Standard</option>
              <option value="hd">HD (High Definition)</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-semibold text-gray-500">Aspect Ratio</label>
            <select 
              value={aspectRatio}
              onChange={(e) => updateNodeData(id, { aspectRatio: e.target.value })}
              className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-700 rounded text-xs py-1 px-2 outline-none focus:border-purple-500"
            >
              <option value="1:1">1:1 (Square)</option>
              <option value="16:9">16:9 (Landscape)</option>
              <option value="9:16">9:16 (Portrait)</option>
            </select>
          </div>
        </div>
      )}

      <div className="p-4 flex flex-col items-center justify-center min-h-[160px] bg-gray-50/50 dark:bg-[#111] relative">
        {data.status === 'loading' && (
          <div className="flex flex-col items-center gap-2 text-purple-500">
            <Loader2 size={24} className="animate-spin" />
            <span className="text-xs font-medium">Generating...</span>
          </div>
        )}
        
        {data.status === 'error' && (
          <div className="flex flex-col items-center gap-2 text-red-500 text-center p-2">
            <AlertCircle size={24} />
            <span className="text-xs font-medium">{data.error || 'Failed to generate'}</span>
          </div>
        )}
        
        {data.status === 'success' && data.imageUrl && (
          <div className="w-full flex flex-col gap-3">
            <img 
              src={data.imageUrl} 
              alt="Generated" 
              className="w-full h-auto object-cover rounded-md shadow-sm border border-gray-200 dark:border-gray-800"
            />
            
            <div className="flex flex-col gap-2 mt-1">
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Refine Image</div>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={data.refinePrompt || ''}
                  onChange={(e) => updateNodeData(id, { refinePrompt: e.target.value })}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleRefine(); }}
                  placeholder="Add details (e.g., make it darker)..." 
                  className="flex-1 bg-white dark:bg-[#222] border border-gray-200 dark:border-gray-700 outline-none rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-purple-500 transition-all"
                />
                <button 
                  onClick={handleRefine}
                  className="bg-purple-500 hover:bg-purple-600 text-white p-1.5 rounded-md transition-colors"
                  title="Regenerate with refinements"
                >
                  <Sparkles size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        {(!data.status || data.status === 'idle') && !data.imageUrl && (
          <div className="text-gray-400 dark:text-gray-600 flex flex-col items-center gap-2">
            <ImageIcon size={32} opacity={0.5} />
            <span className="text-xs text-center px-4">Connect a prompt to generate</span>
          </div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-purple-500 border-2 border-white dark:border-[#1a1a1a]"
      />
    </div>
  );
}
