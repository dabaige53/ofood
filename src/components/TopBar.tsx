import React from 'react';
import { ActiveView } from '../types';

interface TopBarProps {
  activeView: ActiveView;
  backLabel?: string;
  onBack?: () => void;
  onOpenCoupleSpace: () => void;
  onGoHome: () => void;
}

const VIEW_TITLES: Record<ActiveView, string> = {
  timeline: '饮食',
  menu: '点菜',
  todos: '待办',
  recognition: '识别结果',
  recipe: '菜谱',
  confirmed: '今日菜单',
  invite: '双人空间',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  backLabel,
  onBack,
  onOpenCoupleSpace,
  onGoHome,
}) => {
  const isRoot =
    activeView === 'timeline' || activeView === 'menu' || activeView === 'todos';

  const title = VIEW_TITLES[activeView];

  return (
    <header className="sticky top-0 z-30 bg-canvas/85 backdrop-blur-md px-5 pt-3 pb-2.5 flex items-center justify-between gap-4 lg:px-0 lg:pt-0 lg:pb-4 lg:static lg:bg-transparent lg:backdrop-blur-none">
      <div className="flex items-center gap-2.5 min-w-0 min-h-[36px]">
        {isRoot ? (
          <h1 className="text-lg font-semibold tracking-tight text-ink whitespace-nowrap">
            {title}
          </h1>
        ) : onBack ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-full bg-card shadow-soft border border-line px-3 py-1.5 text-xs font-medium text-ink hover:opacity-75 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
              <span>{backLabel || '返回'}</span>
            </button>
            <span className="text-sm font-medium text-muted whitespace-nowrap truncate">
              {title}
            </span>
          </div>
        ) : null}
      </div>

      {/* Frosted Minimal WeChat Capsule */}
      <div
        className="inline-flex items-center rounded-full bg-card shadow-soft border border-line px-2.5 py-1 gap-1.5 shrink-0"
        aria-label="小程序胶囊"
      >
        <button
          type="button"
          onClick={onOpenCoupleSpace}
          title="双人小空间"
          aria-label="打开双人空间与绑定设置"
          className="p-1 text-ink hover:opacity-70 transition-opacity cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <circle cx="5" cy="12" r="1.75" />
            <circle cx="12" cy="12" r="2.25" />
            <circle cx="19" cy="12" r="1.75" />
          </svg>
        </button>
        <span className="w-px h-3.5 bg-line" aria-hidden="true" />
        <button
          type="button"
          onClick={onGoHome}
          title="回到饮食时间线"
          aria-label="回到首页时间线"
          className="p-1 text-ink hover:opacity-70 transition-opacity cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="8" />
            <circle cx="12" cy="12" r="3" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
  );
};
