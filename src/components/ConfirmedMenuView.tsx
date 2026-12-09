import React, { useEffect, useMemo, useState } from 'react';
import {
  ConfirmedMenuRecord,
  CoupleProfile,
  DishRecipe,
  IngredientItem,
  TodoOwnerKey,
} from '../types';
import { SafeImage } from './SafeImage';

export type GroceryHorizon = 'today' | 'tomorrow';

interface ConfirmedMenuViewProps {
  selectedDishes: DishRecipe[];
  confirmedMenu: ConfirmedMenuRecord | null;
  couple: CoupleProfile;
  onOpenRecipe: (dishId: string) => void;
  onRemoveDish: (dishId: string) => void;
  onConfirmAndNotify: (options: {
    syncTodos: boolean;
    items: IngredientItem[];
    targetOwner: TodoOwnerKey;
    horizon: GroceryHorizon;
  }) => void;
  onBackToMenu: () => void;
  onViewTodos: () => void;
}

export const ConfirmedMenuView: React.FC<ConfirmedMenuViewProps> = ({
  selectedDishes,
  confirmedMenu,
  couple,
  onOpenRecipe,
  onRemoveDish,
  onConfirmAndNotify,
  onBackToMenu,
  onViewTodos,
}) => {
  const [syncToTodos, setSyncToTodos] = useState(true);
  const [horizon, setHorizon] = useState<GroceryHorizon>(
    confirmedMenu?.todoHorizon ?? 'today'
  );
  const [targetOwner, setTargetOwner] = useState<TodoOwnerKey>('both');

  // Determine whether the current dish set matches what is already saved as today's menu
  const currentDishIds = selectedDishes.map((d) => d.id);
  const matchesSavedMenu =
    confirmedMenu !== null &&
    confirmedMenu.dishIds.length === currentDishIds.length &&
    currentDishIds.every((id) => confirmedMenu.dishIds.includes(id));

  // Track whether user just modified grocery options after confirmation
  const [dirtyAfterConfirm, setDirtyAfterConfirm] = useState(false);

  const isConfirmedView = matchesSavedMenu && !dirtyAfterConfirm;

  // Deduplicated ingredients across all selected dishes
  const allIngredients = useMemo(() => {
    const seen = new Set<string>();
    const list: IngredientItem[] = [];
    selectedDishes.forEach((dish) => {
      dish.ingredients.forEach((ing) => {
        if (!seen.has(ing.name)) {
          seen.add(ing.name);
          list.push(ing);
        }
      });
    });
    return list;
  }, [selectedDishes]);

  // Checked = needs to be purchased and added to todo
  const [checkedNames, setCheckedNames] = useState<string[]>(() =>
    allIngredients.map((i) => i.name)
  );

  useEffect(() => {
    setCheckedNames((prev) => {
      const validSet = new Set(allIngredients.map((i) => i.name));
      const kept = prev.filter((name) => validSet.has(name));
      const newOnes = allIngredients
        .map((i) => i.name)
        .filter((name) => !prev.includes(name));
      return [...kept, ...newOnes];
    });
  }, [allIngredients]);

  const checkedIngredients = allIngredients.filter((i) =>
    checkedNames.includes(i.name)
  );
  const allSelected =
    allIngredients.length > 0 &&
    checkedIngredients.length === allIngredients.length;
  const willGenerateTodo = syncToTodos && checkedIngredients.length > 0;

  const totalKcal = selectedDishes.reduce((sum, d) => sum + d.kcal, 0);
  const horizonLabel = horizon === 'today' ? '今天' : '明天';
  const ownerLabel =
    targetOwner === 'both'
      ? '一起'
      : targetOwner === 'wife'
      ? couple.myName
      : couple.partnerName;

  const getChefInitial = (chef: 'wife' | 'husband') =>
    chef === 'wife'
      ? (couple.myName || '莹').trim().charAt(0)
      : (couple.partnerName || '渊').trim().charAt(0);

  const toggleIngredient = (name: string) => {
    setDirtyAfterConfirm(true);
    setCheckedNames((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const toggleSelectAll = () => {
    setDirtyAfterConfirm(true);
    if (allSelected) {
      setCheckedNames([]);
    } else {
      setCheckedNames(allIngredients.map((i) => i.name));
    }
  };

  const previewTitle = useMemo(() => {
    if (checkedIngredients.length === 0) return '';
    const head = checkedIngredients
      .slice(0, 3)
      .map((i) => i.name)
      .join('、');
    return checkedIngredients.length > 3
      ? `买${head} 等 ${checkedIngredients.length} 项`
      : `买${head}`;
  }, [checkedIngredients]);

  if (selectedDishes.length === 0) {
    return (
      <div className="flex-1 px-5 pt-4 flex flex-col gap-4 lg:px-0">
        <div className="bg-card rounded-2xl px-6 py-10 shadow-soft border border-line flex flex-col items-center text-center gap-3">
          <p className="text-sm font-medium text-ink">今日菜单还没选菜</p>
          <p className="text-xs text-muted">先回去挑一两道想吃的菜吧</p>
          <button
            type="button"
            onClick={onBackToMenu}
            className="mt-1 px-4 py-2 rounded-full bg-ink text-card text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            去点菜
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 px-5 pt-2 flex flex-col gap-4 lg:px-0">
      {/* Top Status Summary */}
      <section className="bg-card rounded-2xl p-4 shadow-soft border border-line flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-ink">
            {isConfirmedView ? '今日菜单' : '确认今日菜单'}
          </h2>
          <p className="text-xs text-muted mt-0.5 font-mono tabular-nums">
            {isConfirmedView && confirmedMenu
              ? `${confirmedMenu.date} · ${selectedDishes.length} 道菜 · ${totalKcal} kcal`
              : `共 ${selectedDishes.length} 道菜 · ${totalKcal} kcal`}
          </p>
        </div>
        {isConfirmedView && confirmedMenu && (
          <span className="text-xs font-medium text-sage shrink-0">
            已同步 · {confirmedMenu.confirmedAt}
          </span>
        )}
      </section>

      {/* Ordered Dishes (click left to open recipe & cook) */}
      <section className="flex flex-col gap-2">
        <div className="px-1 flex items-center justify-between">
          <span className="text-xs font-semibold text-ink">
            {isConfirmedView ? '点菜名看做法' : '已选菜品'}
          </span>
          <button
            type="button"
            onClick={onBackToMenu}
            className="text-xs text-muted hover:text-ink transition-colors cursor-pointer"
          >
            加菜
          </button>
        </div>
        <div className="bg-card rounded-2xl px-4 shadow-soft border border-line flex flex-col divide-y divide-subtle">
          {selectedDishes.map((dish) => (
            <div key={dish.id} className="py-3 flex items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenRecipe(dish.id)}
                className="flex-1 flex items-center gap-3 min-w-0 text-left group cursor-pointer"
              >
                <SafeImage
                  src={dish.image}
                  alt={dish.title}
                  className="w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate group-hover:underline">
                    {dish.title}
                  </p>
                  <p className="text-xs text-muted font-mono tabular-nums mt-0.5">
                    {dish.kcal} kcal · {dish.time} · {getChefInitial(dish.chef)}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDirtyAfterConfirm(true);
                  onRemoveDish(dish.id);
                }}
                className="text-xs text-muted hover:text-ink px-2 py-1 rounded-lg hover:bg-subtle transition-colors shrink-0 cursor-pointer"
              >
                移除
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Grocery Todo Generation & Scope Selection */}
      <section className="bg-card rounded-2xl p-4 shadow-soft border border-line flex flex-col gap-3.5">
        <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
          <div>
            <span className="text-xs font-semibold text-ink block">
              顺便生成买菜待办
            </span>
            <span className="text-[11px] text-muted mt-0.5 block">
              {syncToTodos
                ? '勾选需要购买的食材，家里已有的可取消'
                : '关闭后仅同步菜单，不写入待办'}
            </span>
          </div>
          <input
            type="checkbox"
            checked={syncToTodos}
            onChange={(e) => {
              setSyncToTodos(e.target.checked);
              setDirtyAfterConfirm(true);
            }}
            className="w-4 h-4 rounded border-line text-ink focus:ring-0 accent-ink cursor-pointer shrink-0"
          />
        </label>

        {syncToTodos && (
          <>
            <div className="pt-3 border-t border-subtle flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted font-mono tabular-nums">
                  已选 {checkedIngredients.length} / {allIngredients.length} 项
                </span>
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="text-xs text-ink hover:opacity-70 transition-opacity cursor-pointer"
                >
                  {allSelected ? '全不选' : '全选'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {allIngredients.map((ing) => {
                  const checked = checkedNames.includes(ing.name);
                  return (
                    <button
                      key={ing.name}
                      type="button"
                      onClick={() => toggleIngredient(ing.name)}
                      aria-pressed={checked}
                      className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer text-left border ${
                        checked
                          ? 'bg-subtle border-ink/25 text-ink'
                          : 'bg-canvas/70 border-transparent text-muted'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`w-3.5 h-3.5 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-ink text-card'
                              : 'border border-line bg-card'
                          }`}
                        >
                          {checked && (
                            <svg
                              className="w-2 h-2"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </span>
                        <span
                          className={`font-medium truncate ${
                            checked ? '' : 'line-through'
                          }`}
                        >
                          {ing.name}
                        </span>
                      </span>
                      <span className="font-mono opacity-75 tabular-nums shrink-0">
                        {ing.amount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {checkedIngredients.length > 0 && (
              <div className="pt-3 border-t border-subtle flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted">加入日期</span>
                  <div className="inline-flex items-center gap-1">
                    {(
                      [
                        { key: 'today', label: '今天' },
                        { key: 'tomorrow', label: '明天' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          setHorizon(opt.key);
                          setDirtyAfterConfirm(true);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          horizon === opt.key
                            ? 'bg-ink text-card'
                            : 'bg-subtle text-ink/75 hover:text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted">谁去买</span>
                  <div className="inline-flex items-center gap-1">
                    {(
                      [
                        { key: 'both', label: '一起' },
                        { key: 'wife', label: couple.myName },
                        { key: 'husband', label: couple.partnerName },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          setTargetOwner(opt.key);
                          setDirtyAfterConfirm(true);
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          targetOwner === opt.key
                            ? 'bg-ink text-card'
                            : 'bg-subtle text-ink/75 hover:text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-xl bg-canvas px-3 py-2.5 text-xs text-muted leading-relaxed">
              {willGenerateTodo ? (
                <span>
                  将加入「<span className="text-ink font-medium">{horizonLabel}</span>」待办：
                  <span className="text-ink font-medium">{previewTitle}</span>
                  {' · '}
                  {ownerLabel}
                </span>
              ) : (
                <span>未勾选食材，确认后仅同步今日菜单</span>
              )}
            </div>
          </>
        )}
      </section>

      {/* Bottom Action */}
      <div className="mt-auto pt-2 flex flex-col gap-2.5">
        {isConfirmedView ? (
          <>
            {confirmedMenu?.todoSynced && (
              <button
                type="button"
                onClick={onViewTodos}
                className="w-full py-3.5 rounded-full bg-sage text-card text-sm font-medium shadow-soft hover:opacity-95 transition-opacity cursor-pointer"
              >
                查看{confirmedMenu.todoHorizon === 'tomorrow' ? '明天' : '今天'}待办
              </button>
            )}
            <button
              type="button"
              onClick={onBackToMenu}
              className="w-full py-3 rounded-full bg-card border border-line text-xs font-medium text-muted text-center hover:text-ink transition-colors cursor-pointer"
            >
              调整菜单
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              onConfirmAndNotify({
                syncTodos: willGenerateTodo,
                items: checkedIngredients,
                targetOwner,
                horizon,
              });
              setDirtyAfterConfirm(false);
            }}
            className="w-full py-3.5 rounded-full bg-ink text-card text-sm font-medium shadow-soft hover:opacity-90 transition-opacity cursor-pointer"
          >
            {willGenerateTodo
              ? `${confirmedMenu ? '更新' : '发送'}菜单并加入${horizonLabel}待办`
              : confirmedMenu
              ? '更新今日菜单'
              : '仅发送今日菜单'}
          </button>
        )}
      </div>
    </div>
  );
};
