import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Layers, Loader2, AlertCircle, Download } from 'lucide-react';

export function MergeNode({ id, data }: { id: string; data: any }) {
  return (
    <div className="bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg w-72 overflow-hidden transition-all hover:shadow-xl group">
      {/* Two input handles for merging */}
      <Handle
        type="target"
        position={Position.Left}
        id="a"
        style={{ top: '30%' }}
        className="w-3 h-3 bg-amber-500 border-2 border-white dark:border-[#1a1a1a]"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="b"
        style={{ top: '70%' }}
        className="w-3 h-3 bg-amber-500 border-2 border-white dark:border-[#1a1a1a]"
      />
      
      <div className="bg-amber-50 dark:bg-amber-900/20 px-4 py-2 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
          <Layers size={16} />
          <span className="font-semibold text-xs uppercase tracking-wider">Merge</span>
        </div>
        
        {data.status === 'success' && data.imageUrl && (
          <button className="text-gray-400 hover:text-amber-500 p-1 rounded transition-colors" title="Download">
            <Download size={14} />
          </button>
        )}
      </div>
      
      <div className="p-4 flex flex-col items-center justify-center min-h-[160px] bg-gray-50/50 dark:bg-[#111] relative">
        {data.status === 'loading' && (
          <div className="flex flex-col items-center gap-2 text-amber-500">
            <Loader2 size={24} className="animate-spin" />
            <span className="text-xs font-medium">Blending...</span>
          </div>
        )}
        
        {data.status === 'error' && (
          <div className="flex flex-col items-center gap-2 text-red-500 text-center p-2">
            <AlertCircle size={24} />
            <span className="text-xs font-medium">{data.error || 'Merge failed'}</span>
          </div>
        )}
        
        {data.status === 'success' && data.imageUrl && (
          <img 
            src={data.imageUrl} 
            alt="Merged" 
            className="w-full h-auto object-cover rounded-md shadow-sm border border-gray-200 dark:border-gray-800"
          />
        )}

        {(!data.status || data.status === 'idle') && !data.imageUrl && (
          <div className="text-gray-400 dark:text-gray-600 flex flex-col items-center gap-2">
            <Layers size={32} opacity={0.5} />
            <span className="text-xs text-center px-4">Connect two nodes to blend</span>
          </div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-amber-500 border-2 border-white dark:border-[#1a1a1a]"
      />
    </div>
  );
}
