import React, { useState } from 'react';
import { Plus, MessageSquareText, Image as ImageIcon, Video, Settings } from 'lucide-react';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { v4 as uuidv4 } from 'uuid';
import { ApiKeysModal } from './ApiKeysModal';

export function LeftVerticalToolbar() {
  const { addNode } = useWorkflowStore();
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleAddNode = (type: 'promptNode' | 'imageNode' | 'videoNode') => {
    const offset = Math.random() * 50;
    addNode({
      id: `${type}-${uuidv4()}`,
      type,
      position: { x: window.innerWidth / 2 - 100 + offset, y: window.innerHeight / 2 - 100 + offset },
      data: { status: 'idle' }
    });
    setIsAddMenuOpen(false);
  };

  return (
    <>
      <div className="absolute left-4 top-1/2 -translate-y-1/2 z-40 bg-white/90 dark:bg-[#111]/90 backdrop-blur-xl border border-gray-200/50 dark:border-gray-800/50 rounded-2xl shadow-xl p-2 flex flex-col items-center gap-4">
        
        <div className="relative">
          <button 
            onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${isAddMenuOpen ? 'bg-blue-500 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-blue-500'}`}
            title="Add Node"
          >
            <Plus size={20} className={isAddMenuOpen ? 'rotate-45 transition-transform' : 'transition-transform'} />
          </button>

          {isAddMenuOpen && (
            <div className="absolute left-full top-0 ml-4 w-48 bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl overflow-hidden z-50">
              <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                Add to Canvas
              </div>
              <button 
                onClick={() => handleAddNode('promptNode')}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors text-left"
              >
                <MessageSquareText size={16} className="text-blue-500" />
                <span>Prompt Node</span>
              </button>
              <button 
                onClick={() => handleAddNode('imageNode')}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-purple-50 dark:hover:bg-gray-800 transition-colors text-left"
              >
                <ImageIcon size={16} className="text-purple-500" />
                <span>Image Generator</span>
              </button>
              <button 
                onClick={() => handleAddNode('videoNode')}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-pink-50 dark:hover:bg-gray-800 transition-colors text-left"
              >
                <Video size={16} className="text-pink-500" />
                <span>Video Generator</span>
              </button>
            </div>
          )}
        </div>

        <div className="w-6 h-px bg-gray-200 dark:bg-gray-800"></div>

        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-blue-500 transition-colors"
          title="API Key Settings"
        >
          <Settings size={20} />
        </button>

      </div>

      <ApiKeysModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </>
  );
}
