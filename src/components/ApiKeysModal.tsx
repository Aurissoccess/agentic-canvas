import React, { useState, useEffect } from 'react';
import { X, Save, KeyRound } from 'lucide-react';

interface ApiKeysModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ApiKeysModal({ isOpen, onClose }: ApiKeysModalProps) {
  const [keys, setKeys] = useState({
    geminiKey: '',
    openaiKey: '',
    anthropicKey: '',
    klingAccessKey: '',
    klingSecretKey: ''
  });

  useEffect(() => {
    if (isOpen) {
      setKeys({
        geminiKey: localStorage.getItem('geminiKey') || '',
        openaiKey: localStorage.getItem('openaiKey') || '',
        anthropicKey: localStorage.getItem('anthropicKey') || '',
        klingAccessKey: localStorage.getItem('klingAccessKey') || '',
        klingSecretKey: localStorage.getItem('klingSecretKey') || ''
      });
    }
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('geminiKey', keys.geminiKey);
    localStorage.setItem('openaiKey', keys.openaiKey);
    localStorage.setItem('anthropicKey', keys.anthropicKey);
    localStorage.setItem('klingAccessKey', keys.klingAccessKey);
    localStorage.setItem('klingSecretKey', keys.klingSecretKey);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-[#0a0a0a]">
          <div className="flex items-center gap-2 text-gray-800 dark:text-gray-200">
            <KeyRound size={20} className="text-blue-500" />
            <h2 className="font-semibold text-lg">API Keys Configuration</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto space-y-4 custom-scrollbar">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            These keys are stored securely in your browser's local storage and are sent directly to the respective APIs during generation.
          </p>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Gemini API Key</label>
            <input 
              type="password" 
              value={keys.geminiKey}
              onChange={(e) => setKeys({...keys, geminiKey: e.target.value})}
              placeholder="AIzaSy..." 
              className="w-full bg-gray-100 dark:bg-gray-900 border border-transparent focus:border-blue-500 outline-none rounded-lg px-4 py-2 text-sm transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">OpenAI API Key</label>
            <input 
              type="password" 
              value={keys.openaiKey}
              onChange={(e) => setKeys({...keys, openaiKey: e.target.value})}
              placeholder="sk-..." 
              className="w-full bg-gray-100 dark:bg-gray-900 border border-transparent focus:border-blue-500 outline-none rounded-lg px-4 py-2 text-sm transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Anthropic API Key</label>
            <input 
              type="password" 
              value={keys.anthropicKey}
              onChange={(e) => setKeys({...keys, anthropicKey: e.target.value})}
              placeholder="sk-ant-..." 
              className="w-full bg-gray-100 dark:bg-gray-900 border border-transparent focus:border-blue-500 outline-none rounded-lg px-4 py-2 text-sm transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Kling Access Key</label>
            <input 
              type="text" 
              value={keys.klingAccessKey}
              onChange={(e) => setKeys({...keys, klingAccessKey: e.target.value})}
              placeholder="AK..." 
              className="w-full bg-gray-100 dark:bg-gray-900 border border-transparent focus:border-blue-500 outline-none rounded-lg px-4 py-2 text-sm transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Kling Secret Key</label>
            <input 
              type="password" 
              value={keys.klingSecretKey}
              onChange={(e) => setKeys({...keys, klingSecretKey: e.target.value})}
              placeholder="SK..." 
              className="w-full bg-gray-100 dark:bg-gray-900 border border-transparent focus:border-blue-500 outline-none rounded-lg px-4 py-2 text-sm transition-all"
            />
          </div>

        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0a0a0a] flex justify-end">
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            <Save size={16} />
            Save Keys
          </button>
        </div>
      </div>
    </div>
  );
}
