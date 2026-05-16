"use client";

import React, { useMemo, useState } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { Bot, Send, Loader2 } from 'lucide-react';
import { PromptNode } from '@/components/nodes/PromptNode';
import { ImageNode } from '@/components/nodes/ImageNode';
import { VideoNode } from '@/components/nodes/VideoNode';
import { MergeNode } from '@/components/nodes/MergeNode';
import { QuickMenu } from '@/components/QuickMenu';
import { LeftVerticalToolbar } from '@/components/LeftVerticalToolbar';
import { Toolbar } from '@/components/Toolbar';
import { v4 as uuidv4 } from 'uuid';
export default function WorkflowCanvas() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode, updateNodeData, selectedLlm } = useWorkflowStore();
  
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'ai', content: "Hi! What are we making today?" }
  ]);

  const nodeTypes = useMemo(() => ({
    promptNode: PromptNode,
    imageNode: ImageNode,
    videoNode: VideoNode,
    mergeNode: MergeNode,
  }), []);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userText = chatInput.trim();
    setChatInput('');
    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    setIsChatLoading(true);

    try {
      // Gather local API keys
      const apiKeys = {
        geminiKey: localStorage.getItem('geminiKey') || '',
        openaiKey: localStorage.getItem('openaiKey') || '',
        anthropicKey: localStorage.getItem('anthropicKey') || ''
      };

      const res = await fetch('/api/llm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userText, model: selectedLlm, apiKeys })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);

      const englishPrompt = data.enhancedPrompt;
      setMessages(prev => [...prev, { role: 'ai', content: `Awesome! I've added a prompt node for you:\n\n"${englishPrompt}"` }]);

      // Add a prompt node to the canvas automatically
      const newNodeId = `promptNode-${uuidv4()}`;
      addNode({
        id: newNodeId,
        type: 'promptNode',
        position: { x: window.innerWidth / 2 - 150, y: window.innerHeight / 2 - 100 },
        data: { prompt: englishPrompt, status: 'success' }
      });

    } catch (error: any) {
      setMessages(prev => [...prev, { role: 'ai', content: `Sorry, an error occurred: ${error.message}` }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            const newNodeId = `imageNode-${uuidv4()}`;
            addNode({
              id: newNodeId,
              type: 'imageNode',
              // Use approximate mouse position relative to canvas
              position: { x: e.clientX - 350, y: e.clientY - 100 },
              data: { status: 'success', imageUrl: event.target.result as string }
            });
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-background flex flex-row-reverse">
      
      {/* Right Sidebar / Chatbot Panel */}
      <div className="w-96 h-full border-l border-gray-200 dark:border-gray-800 bg-[#fafafa] dark:bg-[#0a0a0a] flex flex-col shadow-xl z-10 relative">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center">
              <Bot size={18} />
            </div>
            <div>
              <h2 className="font-semibold text-sm">Agentic Canvas</h2>
            </div>
          </div>
        </div>
        
        <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4 custom-scrollbar">
          {messages.map((msg, i) => (
            <div key={i} className="flex gap-3">
              {msg.role === 'ai' && (
                <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot size={14} />
                </div>
              )}
              <div className={`p-3 text-sm rounded-2xl ${msg.role === 'ai' ? 'bg-transparent text-gray-800 dark:text-gray-200' : 'bg-blue-600 text-white rounded-br-none ml-auto max-w-[85%]'}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isChatLoading && (
            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center flex-shrink-0 mt-1">
                <Bot size={14} />
              </div>
              <div className="p-3 text-sm text-gray-500 flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" /> Thinking...
              </div>
            </div>
          )}
        </div>

        <div className="p-4 pb-6">
          <form onSubmit={handleChatSubmit} className="relative">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Describe your idea or request..." 
              className="w-full bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-800 outline-none rounded-xl px-4 py-3.5 pr-12 text-sm focus:ring-1 focus:ring-blue-500 transition-all shadow-sm"
            />
            <button 
              type="submit" 
              disabled={isChatLoading || !chatInput.trim()}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-white hover:bg-blue-500 rounded-lg disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-gray-400 transition-colors"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>

      {/* Main Canvas */}
      <div 
        className="flex-1 h-full relative bg-[#f5f5f5] dark:bg-[#050505]"
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        <Toolbar />
        <LeftVerticalToolbar />
        <QuickMenu />
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background color="#555" variant={BackgroundVariant.Dots} gap={24} size={1} />
          <Controls className="dark:bg-[#1a1a1a] dark:text-white dark:border-gray-800" />
          <MiniMap 
            className="dark:bg-[#1a1a1a] dark:border-gray-800 rounded-lg shadow-md mb-4 ml-4"
            nodeColor="#4b5563"
            maskColor="rgba(0, 0, 0, 0.2)"
            position="bottom-left"
          />
        </ReactFlow>
      </div>
    </div>
  );
}
