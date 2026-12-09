import React from 'react';
import { CoupleProfile, DishRecipe } from '../types';
import { SafeImage } from './SafeImage';

interface RecipeDetailViewProps {
  recipe: DishRecipe;
  isOrdered: boolean;
  completedSteps: number[];
  couple: CoupleProfile;
  onToggleOrder: (dishId: string) => void;
  onToggleStep: (dishId: string, stepIndex: number) => void;
}

export const RecipeDetailView: React.FC<RecipeDetailViewProps> = ({
  recipe,
  isOrdered,
  completedSteps,
  couple,
  onToggleOrder,
  onToggleStep,
}) => {
  const chefName =
    recipe.chef === 'wife' ? couple.myName : couple.partnerName;

  return (
    <div className="flex-1 px-5 pt-1 flex flex-col gap-4 lg:px-0">
      {/* Dish Hero Card */}
      <section className="bg-card rounded-2xl p-3 shadow-soft border border-line flex flex-col gap-3">
        <SafeImage
          src={recipe.image}
          alt={recipe.title}
          className="w-full h-44 rounded-xl object-cover"
        />
        <div className="px-1 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-base font-semibold text-ink truncate">
              {recipe.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5 mt-1 text-xs text-muted font-mono tabular-nums">
              <span className="inline-flex items-center gap-1">
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
                </svg>
                {recipe.kcal} kcal
              </span>
              <span className="inline-flex items-center gap-1">
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                {recipe.time}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-subtle text-ink text-[11px] font-sans font-medium whitespace-nowrap">
                {chefName}
                {recipe.chefBadgeTitle}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onToggleOrder(recipe.id)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
              isOrdered
                ? 'bg-ink text-card'
                : 'bg-subtle text-ink border border-line hover:bg-ink hover:text-card'
            }`}
          >
            {isOrdered ? (
              <>
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>已点</span>
              </>
            ) : (
              <>
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="M12 5v14" />
                </svg>
                <span>点这道</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Ingredients Card */}
      <section className="bg-card rounded-2xl p-4 shadow-soft border border-line flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink">
            <svg
              className="w-4 h-4 text-muted"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span>备料清单</span>
          </div>
          <span className="font-mono text-xs text-muted tabular-nums">
            {recipe.ingredients.length} 项
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {recipe.ingredients.map((ing) => (
            <div
              key={ing.name}
              className="rounded-xl bg-subtle px-3 py-2 flex items-center justify-between text-xs"
            >
              <span className="text-ink font-medium truncate">{ing.name}</span>
              <span className="font-mono text-ink/75 tabular-nums shrink-0 ml-2">
                {ing.amount}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Illustrated Cooking Steps */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink">
            <svg
              className="w-4 h-4 text-muted"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            <span>做菜方案 · 图文步骤</span>
          </div>
          <span className="font-mono text-xs text-muted tabular-nums">
            {recipe.steps.length} 步
          </span>
        </div>

        {recipe.steps.map((step, idx) => {
          const isDone = completedSteps.includes(idx);
          return (
            <article
              key={`${recipe.id}-step-${idx}`}
              onClick={() => onToggleStep(recipe.id, idx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleStep(recipe.id, idx);
                }
              }}
              className={`bg-card rounded-2xl p-3 shadow-soft border border-line flex flex-col gap-2.5 cursor-pointer transition-opacity ${
                isDone ? 'opacity-60' : ''
              }`}
            >
              <SafeImage
                src={step.image}
                alt={`步骤${idx + 1} ${step.title}`}
                className="w-full h-36 rounded-xl object-cover"
              />
              <div className="px-1 flex items-start gap-2.5">
                <span
                  className={`w-6 h-6 rounded-full font-mono text-xs font-medium inline-flex items-center justify-center shrink-0 transition-colors ${
                    isDone ? 'bg-sage text-card' : 'bg-ink text-card'
                  }`}
                >
                  {isDone ? (
                    <svg
                      className="w-3.5 h-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    idx + 1
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{step.title}</p>
                  <p className="text-xs text-muted mt-0.5 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
