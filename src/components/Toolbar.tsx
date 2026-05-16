import React, { useState, useRef, useEffect } from 'react';
import { Cpu, Image as ImageIcon, Video, Plus, MessageSquareText } from 'lucide-react';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { CustomSelect, SelectGroup } from './ui/CustomSelect';
import { v4 as uuidv4 } from 'uuid';

const llmGroups: SelectGroup[] = [
  {
    label: 'Gemini',
    options: [
      { value: 'gemini-3.1-pro-preview', label: 'Gemini 3.1 Pro (Preview)' },
      { value: 'gemini-3-flash-preview', label: 'Gemini 3.0 Flash' },
      { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
      { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
      { value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
    ]
  },
  {
    label: 'ChatGPT',
    options: [
      { value: 'o1-preview', label: 'OpenAI o1-preview' },
      { value: 'o1-mini', label: 'OpenAI o1-mini' },
      { value: 'gpt-4o', label: 'ChatGPT 4o' },
      { value: 'gpt-4-turbo', label: 'ChatGPT 4 Turbo' },
      { value: 'gpt-3.5-turbo', label: 'ChatGPT 3.5' },
    ]
  },
  {
    label: 'Claude',
    options: [
      { value: 'claude-3-5-sonnet-20240620', label: 'Claude 3.5 Sonnet' },
      { value: 'claude-3-opus-20240229', label: 'Claude 3 Opus' },
      { value: 'claude-3-haiku-20240307', label: 'Claude 3 Haiku' },
    ]
  }
];

const imageGroups: SelectGroup[] = [
  {
    label: '',
    options: [{ value: 'mock', label: 'Fast Mock API' }]
  },
  {
    label: 'Kling AI',
    options: [{ value: 'kling-image-v1', label: 'Kling Image Gen' }]
  },
  {
    label: 'Banana',
    options: [{ value: 'nano-banana-2', label: 'Nano Banana 2' }]
  },
  {
    label: 'Google Imagen',
    options: [
      { value: 'imagen-4.0-ultra-generate-001', label: 'Google Imagen 4.0 Ultra' },
      { value: 'imagen-4.0-generate-001', label: 'Google Imagen 4.0' },
      { value: 'imagen-4.0-fast-generate-001', label: 'Google Imagen 4.0 Fast' },
    ]
  },
  {
    label: 'DALL-E',
    options: [
      { value: 'dall-e-3', label: 'DALL-E 3' },
      { value: 'dall-e-2', label: 'DALL-E 2' },
    ]
  },
  {
    label: 'Midjourney',
    options: [
      { value: 'midjourney-v6', label: 'Midjourney v6.0' },
      { value: 'midjourney-v5', label: 'Midjourney v5.2' },
    ]
  }
];

const videoGroups: SelectGroup[] = [
  {
    label: '',
    options: [{ value: 'mock', label: 'Fast Mock API' }]
  },
  {
    label: 'Kling AI (Video)',
    options: [
      { value: 'kling-v3.0', label: 'Kling Video 3.0 (NEW)' },
      { value: 'kling-v2.6', label: 'Kling Video 2.6' },
      { value: 'kling-v2.5-turbo', label: 'Kling Video 2.5 Turbo' },
      { value: 'kling-motion-control', label: 'Kling Motion Control' },
      { value: 'kling-avatar', label: 'Kling Avatar' },
    ]
  },
  {
    label: 'Google Veo',
    options: [
      { value: 'veo-3.1-generate-preview', label: 'Veo 3.1 Preview' },
      { value: 'veo-3.1-fast-generate-preview', label: 'Veo 3.1 Fast' },
      { value: 'veo-3.0-generate-001', label: 'Veo 3.0' },
    ]
  }
];

export function Toolbar() {
  const { 
    selectedLlm, setSelectedLlm,
    selectedImageGen, setSelectedImageGen,
    selectedVideoGen, setSelectedVideoGen
  } = useWorkflowStore();

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-white/90 dark:bg-[#111]/90 backdrop-blur-xl border border-gray-200/50 dark:border-gray-800/50 rounded-2xl shadow-xl px-2 py-1.5 flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
      
      <CustomSelect 
        value={selectedLlm} 
        onChange={setSelectedLlm} 
        groups={llmGroups} 
        icon={<Cpu size={16} className="text-blue-500" />} 
      />

      <div className="w-px h-6 bg-gray-200 dark:bg-gray-800 mx-1"></div>

      <CustomSelect 
        value={selectedImageGen} 
        onChange={setSelectedImageGen} 
        groups={imageGroups} 
        icon={<ImageIcon size={16} className="text-purple-500" />} 
      />

      <div className="w-px h-6 bg-gray-200 dark:bg-gray-800 mx-1"></div>

      <CustomSelect 
        value={selectedVideoGen} 
        onChange={setSelectedVideoGen} 
        groups={videoGroups} 
        icon={<Video size={16} className="text-pink-500" />} 
      />

    </div>
  );
}
