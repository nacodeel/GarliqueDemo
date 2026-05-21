import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical } from 'lucide-react';

interface ActionMenuProps {
  actions: {
    label: string;
    onClick: (e: React.MouseEvent) => void;
    className?: string;
  }[];
}

export const ActionMenu: React.FC<ActionMenuProps> = ({ actions }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 hover:bg-stone-100 rounded-lg text-stone-400 hover:text-stone-900 transition-colors"
        title="Действия"
      >
        <MoreVertical size={18} />
      </button>
      {isOpen && (
        <div className="absolute right-0 top-10 z-50 w-48 bg-white rounded-xl shadow-xl border border-stone-100 py-1">
          {actions.map((action, index) => (
            <button 
              key={index}
              onClick={(e) => {
                action.onClick(e);
                setIsOpen(false);
              }}
              className={`w-full text-left px-4 py-2 text-sm ${action.className || 'text-stone-700 hover:bg-stone-50'}`}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
