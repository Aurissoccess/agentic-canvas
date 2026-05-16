import React, { useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Video, Loader2, AlertCircle, Download, Settings2 } from 'lucide-react';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export function VideoNode({ id, data }: { id: string; data: any }) {
  const updateNodeData = useWorkflowStore(state => state.updateNodeData);
  const [showSettings, setShowSettings] = useState(false);

  const quality = data.quality || 'standard';
  const duration = data.duration || '5';

  return (
    <div className="bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg w-72 overflow-hidden transition-all hover:shadow-xl group">
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 bg-pink-500 border-2 border-white dark:border-[#1a1a1a]"
      />
      
      <div className="bg-pink-50 dark:bg-pink-900/20 px-4 py-2 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2 text-pink-600 dark:text-pink-400">
          <Video size={16} />
          <span className="font-semibold text-xs uppercase tracking-wider">Video</span>
        </div>
        
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`p-1 rounded transition-colors ${showSettings ? 'text-pink-500 bg-pink-100 dark:bg-pink-900/40' : 'text-gray-400 hover:text-pink-500'}`}
            title="Settings"
          >
            <Settings2 size={14} />
          </button>
          {data.status === 'success' && data.videoUrl && (
            <button className="text-gray-400 hover:text-pink-500 p-1 rounded transition-colors" title="Download">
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
              className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-700 rounded text-xs py-1 px-2 outline-none focus:border-pink-500"
            >
              <option value="standard">Standard (720p)</option>
              <option value="pro">Pro (1080p)</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-semibold text-gray-500">Duration</label>
            <select 
              value={duration}
              onChange={(e) => updateNodeData(id, { duration: e.target.value })}
              className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-700 rounded text-xs py-1 px-2 outline-none focus:border-pink-500"
            >
              <option value="5">5 Seconds</option>
              <option value="10">10 Seconds</option>
            </select>
          </div>
        </div>
      )}

      <div className="p-4 flex flex-col items-center justify-center min-h-[160px] bg-gray-50/50 dark:bg-[#111] relative">
        {data.status === 'loading' && (
          <div className="flex flex-col items-center gap-2 text-pink-500">
            <Loader2 size={24} className="animate-spin" />
            <span className="text-xs font-medium">Rendering video...</span>
          </div>
        )}
        
        {data.status === 'error' && (
          <div className="flex flex-col items-center gap-2 text-red-500 text-center p-2">
            <AlertCircle size={24} />
            <span className="text-xs font-medium">{data.error || 'Failed to render'}</span>
          </div>
        )}
        
        {data.status === 'success' && data.videoUrl && (
          <video 
            src={data.videoUrl} 
            controls
            autoPlay
            loop
            muted
            className="w-full h-auto object-cover rounded-md shadow-sm border border-gray-200 dark:border-gray-800"
          />
        )}

        {(!data.status || data.status === 'idle') && !data.videoUrl && (
          <div className="text-gray-400 dark:text-gray-600 flex flex-col items-center gap-2">
            <Video size={32} opacity={0.5} />
            <span className="text-xs text-center px-4">Connect an image to animate</span>
          </div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 bg-pink-500 border-2 border-white dark:border-[#1a1a1a]"
      />
    </div>
  );
}
