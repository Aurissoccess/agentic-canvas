import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export type SelectOption = { value: string; label: string };
export type SelectGroup = { label: string; options: SelectOption[] };

interface CustomSelectProps {
  value: string;
  onChange: (val: string) => void;
  groups: SelectGroup[];
  icon: React.ReactNode;
}

export function CustomSelect({ value, onChange, groups, icon }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Find the selected label
  let selectedLabel = value;
  for (const group of groups) {
    const opt = group.options.find(o => o.value === value);
    if (opt) {
      selectedLabel = opt.label;
      break;
    }
  }

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 px-3 py-1.5 rounded-md transition-colors"
      >
        {icon}
        <span className="truncate max-w-[140px] text-sm font-medium">{selectedLabel}</span>
        <ChevronDown size={14} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 left-0 min-w-[220px] bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl overflow-hidden z-50 max-h-[400px] overflow-y-auto custom-scrollbar">
          {groups.map((group, groupIdx) => (
            <div key={groupIdx} className="py-1">
              {group.label && (
                <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {group.label}
                </div>
              )}
              {group.options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-blue-50 dark:hover:bg-gray-800/80 transition-colors ${
                    value === option.value ? 'text-blue-600 dark:text-blue-400 font-medium bg-blue-50/50 dark:bg-blue-900/10' : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {value === option.value && <Check size={14} className="flex-shrink-0" />}
                </button>
              ))}
              {groupIdx < groups.length - 1 && (
                <div className="h-px bg-gray-100 dark:bg-gray-800/50 mx-2 mt-1"></div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
