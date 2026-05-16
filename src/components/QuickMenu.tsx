import React, { useEffect, useRef, useState } from 'react';
import { MessageSquareText, Image as ImageIcon, Video, Layers } from 'lucide-react';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { v4 as uuidv4 } from 'uuid';

export function QuickMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const addNode = useWorkflowStore((state) => state.addNode);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't open if user is typing in an input or textarea
      if (
        e.key === '/' && 
        document.activeElement?.tagName !== 'INPUT' && 
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        setIsOpen(true);
        // Position menu in center of screen
        setPosition({
          x: window.innerWidth / 2 - 150,
          y: window.innerHeight / 2 - 100,
        });
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setSearchTerm('');
    }
  }, [isOpen]);

  const handleAddNode = (type: string) => {
    addNode({
      id: `${type}-${uuidv4()}`,
      type: `${type}Node`,
      position: { x: window.innerWidth / 2 - 150, y: window.innerHeight / 2 - 100 },
      data: { status: 'idle' },
    });
    setIsOpen(false);
  };

  const options = [
    { id: 'prompt', label: 'Prompt', icon: MessageSquareText, color: 'text-blue-500' },
    { id: 'image', label: 'Image Gen', icon: ImageIcon, color: 'text-purple-500' },
    { id: 'video', label: 'Video Gen', icon: Video, color: 'text-pink-500' },
    { id: 'merge', label: 'Merge', icon: Layers, color: 'text-amber-500' },
  ];

  const filteredOptions = options.filter(o => o.label.toLowerCase().includes(searchTerm.toLowerCase()));

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/5" onClick={() => setIsOpen(false)} />
      <div 
        className="fixed z-50 w-64 bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-800 rounded-xl shadow-2xl overflow-hidden flex flex-col"
        style={{ left: position.x, top: position.y }}
      >
        <div className="p-2 border-b border-gray-200 dark:border-gray-800">
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search nodes..."
            className="w-full bg-gray-100 dark:bg-gray-900 border-none rounded-lg px-3 py-1.5 text-sm outline-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && filteredOptions.length > 0) {
                handleAddNode(filteredOptions[0].id);
              }
            }}
          />
        </div>
        <div className="p-1 max-h-60 overflow-y-auto">
          {filteredOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => handleAddNode(option.id)}
              className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-3 transition-colors"
            >
              <option.icon size={16} className={option.color} />
              {option.label}
            </button>
          ))}
          {filteredOptions.length === 0 && (
            <div className="p-3 text-center text-xs text-gray-500">No nodes found</div>
          )}
        </div>
      </div>
    </>
  );
}
