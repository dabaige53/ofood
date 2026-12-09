import React, { useRef } from 'react';
import { STITCH_IMAGES } from '../data/initialData';
import {
  CoupleProfile,
  DayDietData,
  DishRecipe,
  PendingRecognition,
} from '../types';
import { SafeImage } from './SafeImage';

interface TimelineViewProps {
  days: DayDietData[];
  selectedDayIdx: number;
  onSelectDay: (idx: number) => void;
  couple: CoupleProfile;
  todayConfirmedDishes: DishRecipe[];
  todayMenuDate?: string;
  onOpenTodayMenu: () => void;
  mediaSheetOpen: boolean;
  onSetMediaSheetOpen: (open: boolean) => void;
  onStartRecognition: (payload: PendingRecognition) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  days,
  selectedDayIdx,
  onSelectDay,
  couple,
  todayConfirmedDishes,
  todayMenuDate,
  onOpenTodayMenu,
  mediaSheetOpen,
  onSetMediaSheetOpen,
  onStartRecognition,
}) => {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const albumInputRef = useRef<HTMLInputElement>(null);

  const currentDay = days[selectedDayIdx] ?? days[0];
  const totals = currentDay.meals.reduce(
    (acc, meal) => ({
      kcal: acc.kcal + meal.kcal,
      protein: acc.protein + meal.protein,
      carb: acc.carb + meal.carb,
      fat: acc.fat + meal.fat,
    }),
    { kcal: 0, protein: 0, carb: 0, fat: 0 }
  );

  const target = couple.dailyKcalTarget || 1800;
  const remaining = Math.max(0, target - totals.kcal);
  const progressPct = Math.min(100, (totals.kcal / target) * 100);
  const isEmpty = currentDay.meals.length === 0;

  const getOwnerInitial = (owner: 'wife' | 'husband') =>
    owner === 'wife'
      ? (couple.myName || '莹').trim().charAt(0)
      : (couple.partnerName || '渊').trim().charAt(0);

  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : STITCH_IMAGES.dishTomatoBeef;
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      onStartRecognition({
        image: dataUrl,
        title: file.name.replace(/\.[^/.]+$/, '').slice(0, 14) || '番茄牛腩配糙米',
        mealType: now.getHours() < 10 ? '早餐' : now.getHours() < 14 ? '午餐' : '晚餐',
        time: timeStr,
        baseKcal: 410,
        baseProtein: 28,
        baseCarb: 42,
        baseFat: 14,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="flex-1 flex flex-col relative">
      {/* Minimal 7-Day Strip */}
      <section className="px-5 pt-1 pb-3 lg:px-0">
        <div className="bg-card rounded-2xl p-1.5 shadow-soft border border-line grid grid-cols-7 gap-1">
          {days.map((day, idx) => {
            const active = idx === selectedDayIdx;
            const hasLog = day.meals.length > 0;
            return (
              <button
                key={day.date}
                type="button"
                onClick={() => onSelectDay(idx)}
                className={`py-2 rounded-xl flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                  active
                    ? 'bg-ink text-card shadow-soft'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <span className={`text-[10px] ${active ? 'text-card/70' : ''}`}>
                  {day.weekdayShort}
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    active ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {day.dayNum}
                </span>
                <span
                  className={`w-1 h-1 rounded-full ${
                    active ? 'bg-sage' : hasLog ? 'bg-line' : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Icon-Forward Calorie Summary Card */}
      <section className="px-5 pb-4 lg:px-0">
        <div className="bg-card rounded-2xl p-5 shadow-soft border border-line flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                {currentDay.date}
              </span>
              <span className="text-xs text-muted">{currentDay.weekdayLabel}</span>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-sage tabular-nums">
              <svg
                className="w-3.5 h-3.5 text-sage"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 22c4.97 0 9-4.03 9-9-4.97 0-9 4.03-9 9Z" />
                <path d="M12 22c-4.97 0-9-4.03-9-9 4.97 0 9 4.03 9 9Z" />
                <path d="M12 22V2" />
              </svg>
              <span>{remaining} kcal</span>
            </span>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-3xl font-semibold text-ink tracking-tight tabular-nums">
              {totals.kcal.toLocaleString()}
            </span>
            <span className="font-mono text-xs text-muted tabular-nums">
              / {target.toLocaleString()} kcal
            </span>
          </div>

          {/* Sleek Progress Bar */}
          <div className="w-full h-1.5 bg-subtle rounded-full overflow-hidden">
            <div
              className="h-full bg-ink rounded-full transition-all duration-300"
              style={{ width: `${progressPct.toFixed(1)}%` }}
            />
          </div>

          {/* Icon-Based Macro Strip */}
          <div className="grid grid-cols-3 pt-2 border-t border-subtle text-xs">
            <div className="flex items-center gap-1.5" title="蛋白质">
              <svg
                className="w-3.5 h-3.5 text-muted shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 22c4 0 7-3.5 7-8.5C19 8 15.5 2 12 2S5 8 5 13.5C5 18.5 8 22 12 22Z" />
              </svg>
              <span className="font-mono font-medium text-ink tabular-nums">
                {totals.protein}g
              </span>
            </div>
            <div className="flex items-center justify-center gap-1.5" title="碳水化合物">
              <svg
                className="w-3.5 h-3.5 text-muted shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 22 16 8" />
                <path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" />
                <path d="M8.47 7.53 10 6l1.53 1.53a3.5 3.5 0 0 1 0 4.94L10 14l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" />
                <path d="M13.47 2.53 15 1l1.53 1.53a3.5 3.5 0 0 1 0 4.94L15 9l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" />
              </svg>
              <span className="font-mono font-medium text-ink tabular-nums">
                {totals.carb}g
              </span>
            </div>
            <div className="flex items-center justify-end gap-1.5" title="脂肪">
              <svg
                className="w-3.5 h-3.5 text-muted shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
              </svg>
              <span className="font-mono font-medium text-ink tabular-nums">
                {totals.fat}g
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Confirmed Menu Quick Link (shown on matching day) */}
      {todayConfirmedDishes.length > 0 && currentDay.date === todayMenuDate && (
        <section className="px-5 pb-3 lg:px-0">
          <button
            type="button"
            onClick={onOpenTodayMenu}
            className="w-full bg-card rounded-2xl px-4 py-3 shadow-soft border border-line flex items-center justify-between gap-3 text-left hover:border-ink/25 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-semibold text-ink shrink-0">
                今日菜单
              </span>
              <span className="text-xs text-muted truncate">
                {todayConfirmedDishes.map((d) => d.title).join('、')}
              </span>
            </div>
            <span className="font-mono text-xs text-ink shrink-0 tabular-nums">
              {todayConfirmedDishes.length} 道
            </span>
          </button>
        </section>
      )}

      {/* Continuous Vertical Meal Timeline or Empty State */}
      <main className="flex-1 px-5 pt-2 lg:px-0">
        {isEmpty ? (
          <div className="bg-card rounded-2xl px-6 py-10 shadow-soft border border-line flex flex-col items-center text-center gap-3">
            <div className="w-11 h-11 rounded-full bg-subtle text-ink flex items-center justify-center">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                <circle cx="12" cy="13" r="3" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-ink">这一天还没记一餐</p>
              <p className="text-xs text-muted mt-1">
                拍张照或从相册选图就能记下热量
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSetMediaSheetOpen(true)}
              className="mt-1 px-4 py-2 rounded-full bg-ink text-card text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
            >
              去拍一餐
            </button>
          </div>
        ) : (
          <div className="relative flex flex-col gap-3.5">
            <div
              className="absolute left-[5px] top-6 bottom-6 w-px bg-line"
              aria-hidden="true"
            />
            {currentDay.meals.map((meal, index) => (
              <div key={meal.id} className="relative flex items-center gap-3.5">
                <span
                  className={
                    index === 0
                      ? 'w-[11px] h-[11px] rounded-full bg-ink ring-4 ring-canvas shrink-0 z-10'
                      : 'w-[11px] h-[11px] rounded-full bg-card border-2 border-line ring-4 ring-canvas shrink-0 z-10'
                  }
                />
                <div className="flex-1 bg-card rounded-2xl p-3 shadow-soft border border-line flex items-center gap-3.5 min-w-0">
                  <SafeImage
                    src={meal.image}
                    alt={meal.title}
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-medium text-ink truncate">
                        {meal.title}
                      </p>
                      <span className="font-mono text-xs text-muted tabular-nums shrink-0">
                        {meal.time}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-subtle text-ink text-[10px] font-medium inline-flex items-center justify-center">
                          {getOwnerInitial(meal.owner)}
                        </span>
                        <span className="text-xs text-muted">{meal.mealType}</span>
                      </div>
                      <span className="font-mono text-xs font-medium text-ink tabular-nums">
                        {meal.kcal} kcal
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Thumb-Reachable Bottom-Right Camera FAB */}
      <button
        type="button"
        onClick={() => onSetMediaSheetOpen(true)}
        className="fixed bottom-20 right-5 lg:static lg:self-end lg:mt-6 z-20 w-12 h-12 rounded-full bg-ink text-card shadow-lg inline-flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
        aria-label="拍照记一餐"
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
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
          <circle cx="12" cy="13" r="3" />
        </svg>
      </button>

      {/* Hidden Native Camera & Album Inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFilePicked}
        className="hidden"
      />
      <input
        ref={albumInputRef}
        type="file"
        accept="image/*"
        onChange={handleFilePicked}
        className="hidden"
      />

      {/* Minimalist Meal Photo Picker Sheet */}
      {mediaSheetOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) onSetMediaSheetOpen(false);
          }}
          className="fixed inset-0 z-50 bg-ink/25 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="w-full max-w-md bg-card rounded-t-3xl sm:rounded-3xl border border-line shadow-lg px-6 pt-3 pb-7 sm:py-6 flex flex-col gap-5">
            <div className="w-8 h-1 rounded-full bg-line mx-auto sm:hidden" aria-hidden="true" />

            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-ink tracking-tight">
                记一餐
              </span>
              <button
                type="button"
                onClick={() => onSetMediaSheetOpen(false)}
                className="text-xs text-muted hover:text-ink transition-colors py-1 px-1 cursor-pointer"
              >
                取消
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onSetMediaSheetOpen(false);
                  cameraInputRef.current?.click();
                }}
                className="rounded-2xl bg-ink text-card py-6 px-4 flex flex-col items-center justify-center gap-2.5 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
                <span className="text-sm font-medium">拍照</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSetMediaSheetOpen(false);
                  albumInputRef.current?.click();
                }}
                className="rounded-2xl bg-subtle text-ink border border-line/70 py-6 px-4 flex flex-col items-center justify-center gap-2.5 hover:bg-canvas active:scale-[0.98] transition-all cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
                <span className="text-sm font-medium">相册</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
