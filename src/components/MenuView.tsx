import React, { useMemo, useState } from 'react';
import {
  ConfirmedMenuRecord,
  CoupleProfile,
  DishCategory,
  DishRecipe,
} from '../types';
import { SafeImage } from './SafeImage';

interface MenuViewProps {
  recipes: DishRecipe[];
  orderedIds: string[];
  confirmedMenu: ConfirmedMenuRecord | null;
  couple: CoupleProfile;
  onToggleOrder: (dishId: string) => void;
  onOpenRecipe: (dishId: string) => void;
  onOpenConfirmedMenu: () => void;
}

const CATEGORIES: { key: 'all' | DishCategory; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'meat', label: '荤菜' },
  { key: 'veg', label: '素菜' },
  { key: 'light', label: '低脂' },
];

export const MenuView: React.FC<MenuViewProps> = ({
  recipes,
  orderedIds,
  confirmedMenu,
  couple,
  onToggleOrder,
  onOpenRecipe,
  onOpenConfirmedMenu,
}) => {
  const [category, setCategory] = useState<'all' | DishCategory>('all');
  const [query, setQuery] = useState('');
  const [cartSheetOpen, setCartSheetOpen] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredDishes = useMemo(() => {
    return recipes.filter((r) => {
      if (category !== 'all' && r.category !== category) return false;
      if (!normalizedQuery) return true;
      const inTitle = r.title.toLowerCase().includes(normalizedQuery);
      const inIngredients = r.ingredients.some((ing) =>
        ing.name.toLowerCase().includes(normalizedQuery)
      );
      return inTitle || inIngredients;
    });
  }, [recipes, category, normalizedQuery]);

  const selectedDishes = recipes.filter((r) => orderedIds.includes(r.id));
  const selectedCount = selectedDishes.length;
  const selectedKcal = selectedDishes.reduce((sum, d) => sum + d.kcal, 0);

  const confirmedDishes = confirmedMenu
    ? recipes.filter((r) => confirmedMenu.dishIds.includes(r.id))
    : [];
  const hasConfirmedMenu = confirmedDishes.length > 0;

  const isSameAsConfirmed =
    hasConfirmedMenu &&
    confirmedMenu !== null &&
    orderedIds.length === confirmedMenu.dishIds.length &&
    orderedIds.every((id) => confirmedMenu.dishIds.includes(id));

  const getChefInitial = (chef: 'wife' | 'husband') =>
    chef === 'wife'
      ? (couple.myName || '莹').trim().charAt(0)
      : (couple.partnerName || '渊').trim().charAt(0);

  const bottomCtaLabel =
    selectedCount === 0
      ? '先选几道菜'
      : isSameAsConfirmed
      ? '查看今日菜单'
      : hasConfirmedMenu
      ? '更新今日菜单'
      : '确认菜单';

  return (
    <div className="flex-1 flex flex-col pb-16 lg:pb-6">
      {/* Quick Entry Card for Today's Confirmed Menu */}
      {hasConfirmedMenu && (
        <section className="px-5 pt-1 pb-3 lg:px-0">
          <button
            type="button"
            onClick={onOpenConfirmedMenu}
            className="w-full bg-card rounded-2xl px-4 py-3 shadow-soft border border-line flex items-center justify-between gap-3 text-left hover:border-ink/25 transition-colors cursor-pointer"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-ink">今日菜单</span>
                <span className="text-[11px] text-sage font-medium">已确认</span>
              </div>
              <p className="text-xs text-muted truncate mt-0.5">
                {confirmedDishes.map((d) => d.title).join('、')}
              </p>
            </div>
            <span className="text-xs font-medium text-ink shrink-0">查看</span>
          </button>
        </section>
      )}

      {/* Search + Category Filter Strip (Scales cleanly when menu grows large) */}
      <section className="px-5 pt-1 pb-3 flex flex-col gap-2.5 lg:px-0">
        <div className="relative flex items-center">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜菜名或食材..."
            aria-label="搜索菜名或食材"
            className="w-full rounded-2xl bg-card border border-line px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 shadow-soft focus:outline-none focus:border-ink/35"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 text-xs text-muted hover:text-ink px-1.5 py-1 cursor-pointer"
            >
              清空
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto">
            {CATEGORIES.map((cat) => {
              const active = category === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategory(cat.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-ink text-card'
                      : 'bg-card border border-line text-muted hover:text-ink'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-muted tabular-nums shrink-0">
            {filteredDishes.length} 道
          </span>
        </div>
      </section>

      {/* Dish List */}
      <main className="flex-1 px-5 flex flex-col gap-3 lg:px-0">
        {filteredDishes.length === 0 ? (
          <div className="bg-card rounded-2xl px-6 py-8 shadow-soft border border-line flex flex-col items-center text-center gap-3">
            <div>
              <p className="text-sm font-medium text-ink">没有找到这道菜</p>
              <p className="text-xs text-muted mt-1">
                换个关键词或看看全部私房菜
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
              className="mt-1 px-4 py-2 rounded-full bg-subtle text-ink text-xs font-medium hover:bg-line/60 transition-colors cursor-pointer"
            >
              看全部菜品
            </button>
          </div>
        ) : (
          filteredDishes.map((dish) => {
            const isOrdered = orderedIds.includes(dish.id);
            return (
              <article
                key={dish.id}
                className={`bg-card rounded-2xl p-3 shadow-soft border transition-colors flex items-center gap-3 ${
                  isOrdered ? 'border-ink/30' : 'border-line'
                }`}
              >
                {/* Left Tap Zone: Opens Recipe Detail */}
                <button
                  type="button"
                  onClick={() => onOpenRecipe(dish.id)}
                  className="flex-1 flex items-center gap-3.5 min-w-0 text-left rounded-xl hover:bg-canvas/70 transition-colors p-0.5 -m-0.5 cursor-pointer group"
                >
                  <SafeImage
                    src={dish.image}
                    alt={dish.title}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0 pr-1">
                    <h2 className="text-sm font-medium text-ink truncate group-hover:underline">
                      {dish.title}
                    </h2>
                    <div className="flex items-center gap-2.5 mt-1.5 text-xs text-muted font-mono tabular-nums">
                      <span>{dish.kcal} kcal</span>
                      <span aria-hidden="true">·</span>
                      <span>{dish.time}</span>
                      <span className="w-4 h-4 rounded-full bg-subtle text-ink text-[10px] font-sans font-medium inline-flex items-center justify-center">
                        {getChefInitial(dish.chef)}
                      </span>
                    </div>
                  </div>
                </button>

                <span className="w-px h-9 bg-subtle shrink-0" aria-hidden="true" />

                {/* Right Tap Zone: Explicit Order Toggle Button */}
                <button
                  type="button"
                  onClick={() => onToggleOrder(dish.id)}
                  aria-pressed={isOrdered}
                  aria-label={isOrdered ? `取消已点${dish.title}` : `点${dish.title}`}
                  className={`h-9 px-3.5 rounded-full text-xs font-medium inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                    isOrdered
                      ? 'bg-ink text-card'
                      : 'bg-subtle text-ink hover:bg-ink hover:text-card'
                  }`}
                >
                  {isOrdered ? '已点' : '点菜'}
                </button>
              </article>
            );
          })
        )}
      </main>

      {/* Bottom Action Dock: Tap left summary to expand Selected Dishes Drawer, right button to Confirm/View */}
      <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-[calc(100%-40px)] max-w-sm lg:static lg:translate-x-0 lg:w-full lg:max-w-none lg:mt-6 z-20">
        <div className="w-full bg-ink text-card rounded-full pl-5 pr-2 py-2 shadow-soft flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={() => setCartSheetOpen(true)}
            className={`flex items-center gap-2 text-xs font-mono tabular-nums min-w-0 py-1 ${
              selectedCount === 0
                ? 'opacity-70 cursor-default'
                : 'hover:opacity-85 cursor-pointer'
            }`}
          >
            <span className="font-semibold whitespace-nowrap">
              已选 {selectedCount} 道
            </span>
            <span className="text-card/40">·</span>
            <span className="text-subtle truncate">{selectedKcal} kcal</span>
          </button>
          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={onOpenConfirmedMenu}
            className={`px-4 py-1.5 rounded-full bg-card text-ink text-xs font-medium transition-opacity whitespace-nowrap shrink-0 ${
              selectedCount === 0
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:opacity-90 cursor-pointer'
            }`}
          >
            {bottomCtaLabel}
          </button>
        </div>
      </div>

      {/* Selected Dishes Drawer (For managing many selected dishes without scrolling) */}
      {cartSheetOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartSheetOpen(false);
          }}
          className="fixed inset-0 z-50 bg-ink/25 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="w-full max-w-md bg-card rounded-t-3xl sm:rounded-3xl p-5 flex flex-col gap-3.5 border border-line shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-semibold text-ink">已选菜品</span>
                <span className="font-mono text-xs text-muted tabular-nums">
                  {selectedCount} 道 · {selectedKcal} kcal
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCartSheetOpen(false)}
                className="text-xs text-muted hover:text-ink cursor-pointer"
              >
                收起
              </button>
            </div>

            {selectedDishes.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">
                还没选菜，去列表挑几道吧
              </p>
            ) : (
              <div className="divide-y divide-subtle max-h-[50vh] overflow-y-auto">
                {selectedDishes.map((dish) => (
                  <div
                    key={dish.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setCartSheetOpen(false);
                        onOpenRecipe(dish.id);
                      }}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                    >
                      <SafeImage
                        src={dish.image}
                        alt={dish.title}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate group-hover:underline">
                          {dish.title}
                        </p>
                        <p className="text-xs text-muted font-mono tabular-nums">
                          {dish.kcal} kcal · {dish.time}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleOrder(dish.id)}
                      className="text-xs text-muted hover:text-ink px-2.5 py-1 rounded-full bg-subtle transition-colors shrink-0 cursor-pointer"
                    >
                      移除
                    </button>
                  </div>
                ))}
              </div>
            )}

            {selectedDishes.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCartSheetOpen(false);
                  onOpenConfirmedMenu();
                }}
                className="w-full py-3 rounded-full bg-ink text-card text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                {bottomCtaLabel}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
