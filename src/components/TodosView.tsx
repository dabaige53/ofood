import React, { useState } from 'react';
import { CoupleProfile, TodoHorizon, TodoItem, TodoOwnerKey } from '../types';

interface TodosViewProps {
  todos: TodoItem[];
  couple: CoupleProfile;
  onToggleTodo: (id: string) => void;
  onAddTodo: (todo: Omit<TodoItem, 'id' | 'done'>, notify: boolean) => void;
  onUpdateTodo: (id: string, updated: Partial<Omit<TodoItem, 'id'>>) => void;
  onDeleteTodo: (id: string) => void;
}

export const TodosView: React.FC<TodosViewProps> = ({
  todos,
  couple,
  onToggleTodo,
  onAddTodo,
  onUpdateTodo,
  onDeleteTodo,
}) => {
  const [ownerFilter, setOwnerFilter] = useState<'all' | TodoOwnerKey>('all');
  const [laterSheetOpen, setLaterSheetOpen] = useState(false);

  // Unified sheet for Adding or Editing a Todo
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formTime, setFormTime] = useState('19:00');
  const [formHorizon, setFormHorizon] = useState<TodoHorizon>('today');
  const [formOwner, setFormOwner] = useState<TodoOwnerKey>('both');
  const [notifyBoth, setNotifyBoth] = useState(true);

  const myInitial = (couple.myName || '莹').trim().charAt(0);
  const partnerInitial = (couple.partnerName || '渊').trim().charAt(0);

  const filterMatches = (item: TodoItem) =>
    ownerFilter === 'all' || item.owner === ownerFilter;

  const todayTodos = todos.filter((t) => t.horizon === 'today' && filterMatches(t));
  const tomorrowTodos = todos.filter(
    (t) => t.horizon === 'tomorrow' && filterMatches(t)
  );
  const weekTodos = todos.filter((t) => t.horizon === 'week' && filterMatches(t));
  const laterTodos = todos.filter((t) => t.horizon === 'later' && filterMatches(t));

  const visibleMainTodos = [...todayTodos, ...tomorrowTodos, ...weekTodos];

  const laterSummaryText =
    laterTodos.length === 1
      ? laterTodos[0].title
      : laterTodos.length > 1
      ? `${laterTodos[0].title} 等 ${laterTodos.length} 项`
      : '';

  const openAddSheet = () => {
    setEditingTodoId(null);
    setFormTitle('');
    setFormTime('19:00');
    setFormHorizon('today');
    setFormOwner(ownerFilter === 'all' ? 'both' : ownerFilter);
    setNotifyBoth(true);
    setSheetOpen(true);
  };

  const openEditSheet = (item: TodoItem) => {
    setEditingTodoId(item.id);
    setFormTitle(item.title);
    setFormTime(/^\d{2}:\d{2}$/.test(item.time) ? item.time : '19:00');
    setFormHorizon(item.horizon);
    setFormOwner(item.owner);
    setNotifyBoth(false);
    setLaterSheetOpen(false);
    setSheetOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = formTitle.trim();
    if (!trimmed) return;

    const resolvedTime = formHorizon === 'later' ? '长期' : formTime || '19:00';

    if (editingTodoId) {
      onUpdateTodo(editingTodoId, {
        title: trimmed,
        time: resolvedTime,
        horizon: formHorizon,
        owner: formOwner,
      });
    } else {
      onAddTodo(
        {
          title: trimmed,
          time: resolvedTime,
          owner: formOwner,
          horizon: formHorizon,
        },
        notifyBoth
      );
    }

    setFormTitle('');
    setEditingTodoId(null);
    setSheetOpen(false);
  };

  const renderBadge = (owner: TodoOwnerKey) => {
    if (owner === 'both') {
      return (
        <span className="px-1.5 h-5 rounded-full bg-subtle text-ink text-[10px] font-medium inline-flex items-center justify-center whitespace-nowrap">
          一起
        </span>
      );
    }
    return (
      <span className="w-5 h-5 rounded-full bg-subtle text-ink text-[11px] font-medium inline-flex items-center justify-center">
        {owner === 'wife' ? myInitial : partnerInitial}
      </span>
    );
  };

  const renderTodoRow = (item: TodoItem) => (
    <div
      key={item.id}
      className="py-3 flex items-center justify-between gap-3 select-none"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          role="checkbox"
          aria-checked={item.done}
          aria-label={`标记${item.title}${item.done ? '未完成' : '已完成'}`}
          onClick={() => onToggleTodo(item.id)}
          className={`w-[18px] h-[18px] rounded-full border shrink-0 inline-flex items-center justify-center transition-colors cursor-pointer ${
            item.done
              ? 'bg-ink border-ink text-card'
              : 'border-line bg-card hover:border-ink/50'
          }`}
        >
          {item.done && (
            <svg
              className="w-2.5 h-2.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </button>

        <button
          type="button"
          onClick={() => openEditSheet(item)}
          className={`text-sm truncate text-left flex-1 py-0.5 cursor-pointer hover:opacity-75 transition-opacity ${
            item.done ? 'text-muted line-through' : 'text-ink'
          }`}
        >
          {item.title}
        </button>
      </div>

      <button
        type="button"
        onClick={() => openEditSheet(item)}
        className="flex items-center gap-2 shrink-0 cursor-pointer hover:opacity-75 transition-opacity"
      >
        <span className="font-mono text-xs text-muted tabular-nums">
          {item.time}
        </span>
        {renderBadge(item.owner)}
      </button>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col relative">
      {/* Owner Filter Strip */}
      <section className="px-5 pt-1 pb-4 flex items-center gap-2 overflow-x-auto lg:px-0">
        {(
          [
            { key: 'all', label: '全部' },
            { key: 'wife', label: couple.myName },
            { key: 'husband', label: couple.partnerName },
            { key: 'both', label: '一起' },
          ] as const
        ).map((tab) => {
          const active = ownerFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setOwnerFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-ink text-card'
                  : 'bg-card border border-line text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </section>

      {/* Continuous Date-Grouped To-Do Stream */}
      <main className="flex-1 px-5 flex flex-col gap-5 lg:px-0">
        {visibleMainTodos.length === 0 ? (
          <div className="bg-card rounded-2xl px-6 py-8 shadow-soft border border-line flex flex-col items-center text-center gap-3">
            <div>
              <p className="text-sm font-medium text-ink">这段时间没有待办</p>
              <p className="text-xs text-muted mt-1">晚饭后一起好好休息一下</p>
            </div>
            <button
              type="button"
              onClick={openAddSheet}
              className="mt-1 px-4 py-2 rounded-full bg-subtle text-ink text-xs font-medium hover:bg-line/60 transition-colors cursor-pointer"
            >
              记一条新待办
            </button>
          </div>
        ) : (
          <>
            {todayTodos.length > 0 && (
              <section className="flex flex-col gap-2">
                <div className="px-1 flex items-center gap-2 text-xs">
                  <span className="font-semibold text-ink">今天</span>
                  <span className="font-mono text-muted tabular-nums">12/06</span>
                </div>
                <div className="bg-card rounded-2xl px-4 shadow-soft border border-line flex flex-col divide-y divide-subtle">
                  {todayTodos.map(renderTodoRow)}
                </div>
              </section>
            )}

            {tomorrowTodos.length > 0 && (
              <section className="flex flex-col gap-2">
                <div className="px-1 flex items-center gap-2 text-xs">
                  <span className="font-semibold text-ink">明天</span>
                  <span className="font-mono text-muted tabular-nums">12/07</span>
                </div>
                <div className="bg-card rounded-2xl px-4 shadow-soft border border-line flex flex-col divide-y divide-subtle">
                  {tomorrowTodos.map(renderTodoRow)}
                </div>
              </section>
            )}

            {weekTodos.length > 0 && (
              <section className="flex flex-col gap-2">
                <div className="px-1 flex items-center gap-2 text-xs">
                  <span className="font-semibold text-ink">本周</span>
                </div>
                <div className="bg-card rounded-2xl px-4 shadow-soft border border-line flex flex-col divide-y divide-subtle">
                  {weekTodos.map(renderTodoRow)}
                </div>
              </section>
            )}
          </>
        )}

        {/* Later / Long-Term Entry Card */}
        {laterTodos.length > 0 && (
          <section className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setLaterSheetOpen(true)}
              className="w-full bg-card rounded-2xl px-4 py-3.5 shadow-soft border border-line flex items-center justify-between gap-3 text-left hover:border-ink/25 transition-colors cursor-pointer"
            >
              <span className="text-sm font-medium text-ink">远期计划</span>
              <span className="text-xs text-muted truncate">
                {laterSummaryText}
              </span>
            </button>
          </section>
        )}
      </main>

      {/* Thumb-Reachable Bottom-Right FAB */}
      <button
        type="button"
        onClick={openAddSheet}
        className="fixed bottom-20 right-5 lg:static lg:self-end lg:mt-6 z-20 w-12 h-12 rounded-full bg-ink text-card shadow-lg inline-flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
        aria-label="新增待办"
      >
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14" />
          <path d="M12 5v14" />
        </svg>
      </button>

      {/* Long-Term To-Dos Bottom Drawer */}
      {laterSheetOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setLaterSheetOpen(false);
          }}
          className="fixed inset-0 z-50 bg-ink/25 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="w-full max-w-md bg-card rounded-t-3xl sm:rounded-3xl p-5 flex flex-col gap-3 border border-line shadow-lg">
            <div className="flex items-center justify-between px-1">
              <span className="text-sm font-semibold text-ink">远期计划</span>
              <button
                type="button"
                onClick={() => setLaterSheetOpen(false)}
                className="text-xs text-muted hover:text-ink cursor-pointer"
              >
                关闭
              </button>
            </div>
            <div className="divide-y divide-subtle max-h-[60vh] overflow-y-auto">
              {laterTodos.map(renderTodoRow)}
            </div>
          </div>
        </div>
      )}

      {/* Unified Add / Edit Todo Bottom Sheet */}
      {sheetOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setSheetOpen(false);
          }}
          className="fixed inset-0 z-50 bg-ink/25 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="w-full max-w-md bg-card rounded-t-3xl sm:rounded-3xl p-5 flex flex-col gap-4 border border-line shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-ink">
                {editingTodoId ? '编辑待办' : '新待办'}
              </h3>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="text-xs text-muted hover:text-ink cursor-pointer"
              >
                取消
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  autoFocus
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="写一条待办..."
                  className="flex-1 min-w-0 rounded-xl bg-subtle border border-line px-3 py-2.5 text-sm text-ink focus:outline-none focus:border-ink/40"
                />
                {formHorizon !== 'later' && (
                  <input
                    type="time"
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    aria-label="时间"
                    className="w-24 shrink-0 rounded-xl bg-subtle border border-line px-2 py-2.5 text-xs font-mono text-ink tabular-nums focus:outline-none"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted">时间</span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { key: 'today', label: '今天' },
                      { key: 'tomorrow', label: '明天' },
                      { key: 'week', label: '本周' },
                      { key: 'later', label: '以后' },
                    ] as const
                  ).map((h) => (
                    <button
                      key={h.key}
                      type="button"
                      onClick={() => setFormHorizon(h.key)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        formHorizon === h.key
                          ? 'bg-ink text-card'
                          : 'bg-subtle text-ink/75 hover:text-ink'
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted">负责人</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFormOwner('wife')}
                    className={`px-3.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      formOwner === 'wife'
                        ? 'bg-ink text-card'
                        : 'bg-subtle text-ink/75 hover:text-ink'
                    }`}
                  >
                    {couple.myName}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormOwner('husband')}
                    className={`px-3.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      formOwner === 'husband'
                        ? 'bg-ink text-card'
                        : 'bg-subtle text-ink/75 hover:text-ink'
                    }`}
                  >
                    {couple.partnerName}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormOwner('both')}
                    className={`px-3.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      formOwner === 'both'
                        ? 'bg-ink text-card'
                        : 'bg-subtle text-ink/75 hover:text-ink'
                    }`}
                  >
                    一起
                  </button>
                </div>
              </div>

              {!editingTodoId && (
                <label className="pt-2 border-t border-subtle flex items-center justify-between text-xs text-muted cursor-pointer select-none">
                  <span>同步并提醒对方</span>
                  <input
                    type="checkbox"
                    checked={notifyBoth}
                    onChange={(e) => setNotifyBoth(e.target.checked)}
                    className="w-4 h-4 rounded border-line text-ink focus:ring-0 accent-ink"
                  />
                </label>
              )}

              <div className="flex items-center gap-2 pt-1">
                {editingTodoId && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTodo(editingTodoId);
                      setSheetOpen(false);
                      setEditingTodoId(null);
                    }}
                    className="px-4 py-2.5 rounded-full bg-subtle text-muted hover:text-ink text-xs font-medium transition-colors cursor-pointer shrink-0"
                  >
                    删除
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-ink text-card text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {editingTodoId
                    ? '保存修改'
                    : notifyBoth
                    ? '添加并提醒'
                    : '添加到清单'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
