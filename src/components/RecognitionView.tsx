import React, { useState } from 'react';
import { CoupleProfile, MealLog, OwnerKey, PendingRecognition } from '../types';
import { SafeImage } from './SafeImage';

interface RecognitionViewProps {
  pending: PendingRecognition;
  couple: CoupleProfile;
  onCommitMeal: (meal: Omit<MealLog, 'id'>) => void;
  onRetake: () => void;
}

const PORTION_OPTIONS = [0.5, 1, 1.5] as const;

export const RecognitionView: React.FC<RecognitionViewProps> = ({
  pending,
  couple,
  onCommitMeal,
  onRetake,
}) => {
  const [portion, setPortion] = useState<number>(1);
  const [owner, setOwner] = useState<OwnerKey>('wife');
  const [title, setTitle] = useState<string>(pending.title);

  const kcal = Math.round(pending.baseKcal * portion);
  const protein = Math.round(pending.baseProtein * portion);
  const carb = Math.round(pending.baseCarb * portion);
  const fat = Math.round(pending.baseFat * portion);

  const handleCommit = () => {
    onCommitMeal({
      title: title.trim() || pending.title,
      mealType: pending.mealType,
      time: pending.time,
      kcal,
      protein,
      carb,
      fat,
      owner,
      image: pending.image,
    });
  };

  return (
    <div className="flex-1 px-5 pt-2 flex flex-col gap-4 lg:px-0">
      {/* Captured Meal Photo & Recognized Dish */}
      <section className="bg-card rounded-2xl p-3 shadow-soft border border-line flex flex-col gap-3.5">
        <SafeImage
          src={pending.image}
          alt={title}
          className="w-full h-48 rounded-xl object-cover"
        />
        <div className="px-1 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="餐食名称"
              className="w-full text-base font-semibold text-ink bg-transparent border-none p-0 focus:outline-none focus:ring-0 truncate"
            />
            <p className="text-xs text-muted mt-0.5 font-mono tabular-nums">
              {pending.time} · {pending.mealType}
            </p>
          </div>
          <span className="inline-flex items-baseline gap-1 shrink-0">
            <span className="font-mono text-2xl font-semibold text-ink tabular-nums">
              {kcal}
            </span>
            <span className="font-mono text-xs text-muted">kcal</span>
          </span>
        </div>

        {/* Macro Row */}
        <div className="grid grid-cols-3 pt-2.5 border-t border-subtle text-xs px-1">
          <div className="flex items-center gap-1.5">
            <span className="text-muted">蛋白</span>
            <span className="font-mono font-medium text-ink tabular-nums">
              {protein}g
            </span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <span className="text-muted">碳水</span>
            <span className="font-mono font-medium text-ink tabular-nums">
              {carb}g
            </span>
          </div>
          <div className="flex items-center justify-end gap-1.5">
            <span className="text-muted">脂肪</span>
            <span className="font-mono font-medium text-ink tabular-nums">
              {fat}g
            </span>
          </div>
        </div>
      </section>

      {/* Quick Adjustments: Portion & Owner */}
      <section className="bg-card rounded-2xl p-4 shadow-soft border border-line flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-muted">份量</span>
          <div className="inline-flex items-center gap-1 bg-subtle p-0.5 rounded-full">
            {PORTION_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setPortion(opt)}
                className={`px-3 py-1 rounded-full text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                  portion === opt
                    ? 'bg-card text-ink shadow-soft font-medium'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {opt} 份
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-subtle">
          <span className="text-xs font-medium text-muted">记录人</span>
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setOwner('wife')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                owner === 'wife'
                  ? 'bg-ink text-card'
                  : 'bg-subtle text-ink/75 hover:text-ink'
              }`}
            >
              {couple.myName}
            </button>
            <button
              type="button"
              onClick={() => setOwner('husband')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                owner === 'husband'
                  ? 'bg-ink text-card'
                  : 'bg-subtle text-ink/75 hover:text-ink'
              }`}
            >
              {couple.partnerName}
            </button>
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="mt-auto pt-2 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={handleCommit}
          className="w-full py-3.5 rounded-full bg-ink text-card text-sm font-medium text-center shadow-soft hover:opacity-90 transition-opacity cursor-pointer"
        >
          记入时间线
        </button>
        <button
          type="button"
          onClick={onRetake}
          className="w-full py-3 rounded-full bg-card border border-line text-xs font-medium text-muted text-center hover:text-ink transition-colors cursor-pointer"
        >
          重拍一张
        </button>
      </div>
    </div>
  );
};
