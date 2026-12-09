import React from 'react';
import { ActiveView } from '../types';

interface BottomNavProps {
  activeView: ActiveView;
  onSelectTab: (tab: 'timeline' | 'menu' | 'todos') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeView, onSelectTab }) => {
  const isRoot =
    activeView === 'timeline' || activeView === 'menu' || activeView === 'todos';
  if (!isRoot) return null;

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-card/90 backdrop-blur-md border-t border-line px-6 py-2 grid grid-cols-3"
      aria-label="主导航"
    >
      <button
        type="button"
        onClick={() => onSelectTab('timeline')}
        className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
          activeView === 'timeline' ? 'text-ink' : 'text-muted hover:text-ink'
        }`}
      >
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={activeView === 'timeline' ? '2' : '1.75'}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <span
          className={`text-[11px] whitespace-nowrap ${
            activeView === 'timeline' ? 'font-semibold' : 'font-normal'
          }`}
        >
          饮食
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('menu')}
        className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
          activeView === 'menu' ? 'text-ink' : 'text-muted hover:text-ink'
        }`}
      >
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={activeView === 'menu' ? '2' : '1.75'}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
          <path d="M7 2v20" />
          <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </svg>
        <span
          className={`text-[11px] whitespace-nowrap ${
            activeView === 'menu' ? 'font-semibold' : 'font-normal'
          }`}
        >
          点菜
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('todos')}
        className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
          activeView === 'todos' ? 'text-ink' : 'text-muted hover:text-ink'
        }`}
      >
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={activeView === 'todos' ? '2' : '1.75'}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
        <span
          className={`text-[11px] whitespace-nowrap ${
            activeView === 'todos' ? 'font-semibold' : 'font-normal'
          }`}
        >
          待办
        </span>
      </button>
    </nav>
  );
};
