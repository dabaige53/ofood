import { useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ConfirmedMenuView } from './components/ConfirmedMenuView';
import { CoupleSpaceView } from './components/CoupleSpaceView';
import { MenuView } from './components/MenuView';
import { RecipeDetailView } from './components/RecipeDetailView';
import { RecognitionView } from './components/RecognitionView';
import { TimelineView } from './components/TimelineView';
import { TodosView } from './components/TodosView';
import { TopBar } from './components/TopBar';
import {
  INITIAL_COUPLE_PROFILE,
  INITIAL_ORDERED_DISH_IDS,
  INITIAL_TODOS,
  INITIAL_WEEK_DAYS,
  RECIPES,
} from './data/initialData';
import {
  ActiveView,
  ConfirmedMenuRecord,
  CoupleProfile,
  DayDietData,
  IngredientItem,
  MealLog,
  PendingRecognition,
  TodoItem,
  TodoOwnerKey,
} from './types';

const STORAGE_KEY = 'minimal_couple_space_v1';

interface PersistedState {
  couple: CoupleProfile;
  days: DayDietData[];
  selectedDayIdx: number;
  orderedIds: string[];
  confirmedMenu: ConfirmedMenuRecord | null;
  todos: TodoItem[];
  completedStepsByRecipe: Record<string, number[]>;
}

const DEFAULT_CONFIRMED_MENU: ConfirmedMenuRecord = {
  date: '12/06',
  dishIds: INITIAL_ORDERED_DISH_IDS,
  confirmedAt: '16:40',
  todoSynced: true,
  todoHorizon: 'today',
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        parsed &&
        parsed.couple &&
        Array.isArray(parsed.days) &&
        parsed.days.length === 7 &&
        Array.isArray(parsed.orderedIds) &&
        Array.isArray(parsed.todos)
      ) {
        return {
          couple: { ...INITIAL_COUPLE_PROFILE, ...parsed.couple },
          days: parsed.days,
          selectedDayIdx:
            typeof parsed.selectedDayIdx === 'number' ? parsed.selectedDayIdx : 5,
          orderedIds: parsed.orderedIds,
          confirmedMenu:
            parsed.confirmedMenu !== undefined
              ? parsed.confirmedMenu
              : DEFAULT_CONFIRMED_MENU,
          todos: parsed.todos,
          completedStepsByRecipe: parsed.completedStepsByRecipe ?? {},
        };
      }
    }
  } catch {
    // Ignore storage parse errors and fall back to defaults
  }

  return {
    couple: INITIAL_COUPLE_PROFILE,
    days: INITIAL_WEEK_DAYS,
    selectedDayIdx: 5,
    orderedIds: INITIAL_ORDERED_DISH_IDS,
    confirmedMenu: DEFAULT_CONFIRMED_MENU,
    todos: INITIAL_TODOS,
    completedStepsByRecipe: {},
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());

  const [couple, setCouple] = useState<CoupleProfile>(initial.couple);
  const [days, setDays] = useState<DayDietData[]>(initial.days);
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(
    initial.selectedDayIdx
  );
  const [orderedIds, setOrderedIds] = useState<string[]>(initial.orderedIds);
  const [confirmedMenu, setConfirmedMenu] =
    useState<ConfirmedMenuRecord | null>(initial.confirmedMenu);
  const [todos, setTodos] = useState<TodoItem[]>(initial.todos);
  const [completedStepsByRecipe, setCompletedStepsByRecipe] = useState<
    Record<string, number[]>
  >(initial.completedStepsByRecipe);

  const [activeView, setActiveView] = useState<ActiveView>('timeline');
  const [returnView, setReturnView] = useState<'timeline' | 'menu' | 'todos'>(
    'timeline'
  );
  const [confirmedReturnView, setConfirmedReturnView] = useState<
    'timeline' | 'menu'
  >('menu');
  const [recipeReturnView, setRecipeReturnView] = useState<'menu' | 'confirmed'>(
    'menu'
  );
  const [activeRecipeId, setActiveRecipeId] = useState<string>(RECIPES[0].id);
  const [pendingRecognition, setPendingRecognition] =
    useState<PendingRecognition | null>(null);
  const [mediaSheetOpen, setMediaSheetOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        couple,
        days,
        selectedDayIdx,
        orderedIds,
        confirmedMenu,
        todos,
        completedStepsByRecipe,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write quota errors
    }
  }, [
    couple,
    days,
    selectedDayIdx,
    orderedIds,
    confirmedMenu,
    todos,
    completedStepsByRecipe,
  ]);

  const navigateRoot = (tab: 'timeline' | 'menu' | 'todos') => {
    setReturnView(tab);
    setActiveView(tab);
  };

  const handleStartRecognition = (payload: PendingRecognition) => {
    setPendingRecognition(payload);
    setReturnView('timeline');
    setActiveView('recognition');
  };

  const handleCommitMeal = (meal: Omit<MealLog, 'id'>) => {
    const newMeal: MealLog = {
      ...meal,
      id: `m-${Date.now()}`,
    };
    setDays((prev) =>
      prev.map((day, idx) =>
        idx === selectedDayIdx
          ? { ...day, meals: [newMeal, ...day.meals] }
          : day
      )
    );
    setPendingRecognition(null);
    setActiveView('timeline');
    showToast('已记入饮食时间线');
  };

  const handleToggleOrder = (dishId: string) => {
    setOrderedIds((prev) =>
      prev.includes(dishId)
        ? prev.filter((id) => id !== dishId)
        : [...prev, dishId]
    );
  };

  const handleOpenRecipe = (
    dishId: string,
    from: 'menu' | 'confirmed' = 'menu'
  ) => {
    setActiveRecipeId(dishId);
    setRecipeReturnView(from);
    setActiveView('recipe');
  };

  const handleOpenConfirmedMenu = (from: 'timeline' | 'menu') => {
    setConfirmedReturnView(from);
    setActiveView('confirmed');
  };

  const handleToggleStep = (dishId: string, stepIndex: number) => {
    setCompletedStepsByRecipe((prev) => {
      const current = prev[dishId] ?? [];
      const next = current.includes(stepIndex)
        ? current.filter((i) => i !== stepIndex)
        : [...current, stepIndex];
      return { ...prev, [dishId]: next };
    });
  };

  const handleConfirmAndNotify = ({
    syncTodos,
    items,
    targetOwner,
    horizon,
  }: {
    syncTodos: boolean;
    items: IngredientItem[];
    targetOwner: TodoOwnerKey;
    horizon: 'today' | 'tomorrow';
  }) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    setConfirmedMenu({
      date: '12/06',
      dishIds: [...orderedIds],
      confirmedAt: timeStr,
      todoSynced: syncTodos && items.length > 0,
      todoHorizon: horizon,
    });

    if (syncTodos && items.length > 0) {
      const title = `买${items
        .slice(0, 3)
        .map((i) => i.name)
        .join('、')}${items.length > 3 ? ` 等 ${items.length} 项` : ''}`;
      const newTodo: TodoItem = {
        id: `t-groc-${Date.now()}`,
        title,
        time: '17:30',
        owner: targetOwner,
        horizon,
        done: false,
      };
      setTodos((prev) => [newTodo, ...prev]);
      const horizonLabel = horizon === 'today' ? '今天' : '明天';
      showToast(`已保存今日菜单，买菜待办已加入「${horizonLabel}」`);
    } else {
      showToast(`已保存今日菜单并通知${couple.myName}和${couple.partnerName}`);
    }
  };

  const handleToggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const handleAddTodo = (
    todo: Omit<TodoItem, 'id' | 'done'>,
    notify: boolean
  ) => {
    const item: TodoItem = {
      ...todo,
      id: `t-${Date.now()}`,
      done: false,
    };
    setTodos((prev) => [item, ...prev]);
    showToast(notify ? '已添加待办并提醒对方' : '已添加到待办');
  };

  const handleUpdateTodo = (
    id: string,
    updated: Partial<Omit<TodoItem, 'id'>>
  ) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updated } : t))
    );
    showToast('已更新待办');
  };

  const handleDeleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    showToast('已删除待办');
  };

  const handleUpdateCouple = (updated: Partial<CoupleProfile>) => {
    setCouple((prev) => ({ ...prev, ...updated }));
  };

  const selectedDishes = RECIPES.filter((r) => orderedIds.includes(r.id));
  const todayConfirmedDishes = confirmedMenu
    ? RECIPES.filter((r) => confirmedMenu.dishIds.includes(r.id))
    : [];
  const activeRecipe =
    RECIPES.find((r) => r.id === activeRecipeId) ?? RECIPES[0];

  const currentDay = days[selectedDayIdx] ?? days[0];
  const currentDayKcal = currentDay.meals.reduce((s, m) => s + m.kcal, 0);
  const pendingTodoCount = todos.filter(
    (t) => t.horizon !== 'later' && !t.done
  ).length;

  const getBackConfig = (): { label: string; onBack: () => void } | null => {
    if (activeView === 'recognition') {
      return { label: '饮食', onBack: () => setActiveView('timeline') };
    }
    if (activeView === 'recipe') {
      return recipeReturnView === 'confirmed'
        ? { label: '今日菜单', onBack: () => setActiveView('confirmed') }
        : { label: '点菜', onBack: () => setActiveView('menu') };
    }
    if (activeView === 'confirmed') {
      return confirmedReturnView === 'timeline'
        ? { label: '饮食', onBack: () => setActiveView('timeline') }
        : { label: '点菜', onBack: () => setActiveView('menu') };
    }
    if (activeView === 'invite') {
      const label =
        returnView === 'menu'
          ? '点菜'
          : returnView === 'todos'
          ? '待办'
          : '饮食';
      return { label, onBack: () => setActiveView(returnView) };
    }
    return null;
  };

  const backConfig = getBackConfig();

  const myInitial = (couple.myName || '莹').trim().charAt(0) || '莹';
  const partnerInitial =
    (couple.partnerName || '渊').trim().charAt(0) || '渊';

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans antialiased">
      <div className="min-h-screen max-w-md mx-auto lg:max-w-5xl lg:px-8 lg:py-8 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
        {/* Desktop Companion Sidebar */}
        <aside className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-8 flex-col gap-4">
          <button
            type="button"
            onClick={() => setActiveView('invite')}
            className="bg-card rounded-2xl p-5 shadow-soft border border-line flex items-center justify-between gap-3 text-left hover:border-ink/25 transition-colors cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-base font-semibold text-ink truncate">
                极简小食光
              </p>
              <p className="text-xs text-muted mt-0.5 truncate">
                {couple.isBound
                  ? `${couple.myName} & ${couple.partnerName}`
                  : '邀请另一半加入'}
              </p>
            </div>
            <div className="flex items-center -space-x-2 shrink-0">
              <span className="w-9 h-9 rounded-full bg-ink text-card text-xs font-medium inline-flex items-center justify-center ring-2 ring-card">
                {myInitial}
              </span>
              <span
                className={`w-9 h-9 rounded-full text-xs font-medium inline-flex items-center justify-center ring-2 ring-card ${
                  couple.isBound
                    ? 'bg-sage text-card'
                    : 'bg-subtle text-muted border border-dashed border-line'
                }`}
              >
                {couple.isBound ? partnerInitial : '?'}
              </span>
            </div>
          </button>

          <nav
            aria-label="主导航"
            className="bg-card rounded-2xl p-2 shadow-soft border border-line flex flex-col gap-1"
          >
            <button
              type="button"
              onClick={() => navigateRoot('timeline')}
              className={`px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm transition-colors cursor-pointer ${
                activeView === 'timeline' || activeView === 'recognition'
                  ? 'bg-ink text-card font-medium'
                  : 'text-muted hover:text-ink hover:bg-subtle'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>饮食</span>
              </span>
              <span className="font-mono text-xs tabular-nums opacity-80">
                {currentDayKcal} kcal
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateRoot('menu')}
              className={`px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm transition-colors cursor-pointer ${
                activeView === 'menu' ||
                activeView === 'recipe' ||
                activeView === 'confirmed'
                  ? 'bg-ink text-card font-medium'
                  : 'text-muted hover:text-ink hover:bg-subtle'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  aria-hidden="true"
                >
                  <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                  <path d="M7 2v20" />
                  <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                </svg>
                <span>点菜</span>
              </span>
              <span className="font-mono text-xs tabular-nums opacity-80">
                {selectedDishes.length} 道
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateRoot('todos')}
              className={`px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm transition-colors cursor-pointer ${
                activeView === 'todos'
                  ? 'bg-ink text-card font-medium'
                  : 'text-muted hover:text-ink hover:bg-subtle'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  aria-hidden="true"
                >
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span>待办</span>
              </span>
              <span className="font-mono text-xs tabular-nums opacity-80">
                {pendingTodoCount} 项
              </span>
            </button>
          </nav>

          {/* Desktop Quick Card for Today's Confirmed Menu */}
          {todayConfirmedDishes.length > 0 && (
            <button
              type="button"
              onClick={() => handleOpenConfirmedMenu('menu')}
              className="bg-card rounded-2xl p-4 shadow-soft border border-line flex flex-col gap-2 text-left hover:border-ink/25 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">今日菜单</span>
                <span className="text-sage font-medium">
                  {todayConfirmedDishes.length} 道
                </span>
              </div>
              <p className="text-xs text-muted truncate">
                {todayConfirmedDishes.map((d) => d.title).join('、')}
              </p>
            </button>
          )}
        </aside>

        {/* Main Content Column */}
        <div className="min-h-screen lg:min-h-0 lg:col-span-8 flex flex-col relative pb-24 lg:pb-8">
          <TopBar
            activeView={activeView}
            backLabel={backConfig?.label}
            onBack={backConfig?.onBack}
            onOpenCoupleSpace={() => {
              if (
                activeView === 'timeline' ||
                activeView === 'menu' ||
                activeView === 'todos'
              ) {
                setReturnView(activeView);
              }
              setActiveView('invite');
            }}
            onGoHome={() => navigateRoot('timeline')}
          />

          {activeView === 'timeline' && (
            <TimelineView
              days={days}
              selectedDayIdx={selectedDayIdx}
              onSelectDay={setSelectedDayIdx}
              couple={couple}
              todayConfirmedDishes={todayConfirmedDishes}
              todayMenuDate={confirmedMenu?.date}
              onOpenTodayMenu={() => handleOpenConfirmedMenu('timeline')}
              mediaSheetOpen={mediaSheetOpen}
              onSetMediaSheetOpen={setMediaSheetOpen}
              onStartRecognition={handleStartRecognition}
            />
          )}

          {activeView === 'recognition' && pendingRecognition && (
            <RecognitionView
              pending={pendingRecognition}
              couple={couple}
              onCommitMeal={handleCommitMeal}
              onRetake={() => {
                setActiveView('timeline');
                setMediaSheetOpen(true);
              }}
            />
          )}

          {activeView === 'menu' && (
            <MenuView
              recipes={RECIPES}
              orderedIds={orderedIds}
              confirmedMenu={confirmedMenu}
              couple={couple}
              onToggleOrder={handleToggleOrder}
              onOpenRecipe={(id) => handleOpenRecipe(id, 'menu')}
              onOpenConfirmedMenu={() => handleOpenConfirmedMenu('menu')}
            />
          )}

          {activeView === 'recipe' && (
            <RecipeDetailView
              recipe={activeRecipe}
              isOrdered={orderedIds.includes(activeRecipe.id)}
              completedSteps={completedStepsByRecipe[activeRecipe.id] ?? []}
              couple={couple}
              onToggleOrder={handleToggleOrder}
              onToggleStep={handleToggleStep}
            />
          )}

          {activeView === 'confirmed' && (
            <ConfirmedMenuView
              selectedDishes={selectedDishes}
              confirmedMenu={confirmedMenu}
              couple={couple}
              onOpenRecipe={(id) => handleOpenRecipe(id, 'confirmed')}
              onRemoveDish={handleToggleOrder}
              onConfirmAndNotify={handleConfirmAndNotify}
              onBackToMenu={() => setActiveView('menu')}
              onViewTodos={() => navigateRoot('todos')}
            />
          )}

          {activeView === 'todos' && (
            <TodosView
              todos={todos}
              couple={couple}
              onToggleTodo={handleToggleTodo}
              onAddTodo={handleAddTodo}
              onUpdateTodo={handleUpdateTodo}
              onDeleteTodo={handleDeleteTodo}
            />
          )}

          {activeView === 'invite' && (
            <CoupleSpaceView
              couple={couple}
              onUpdateCouple={handleUpdateCouple}
              onEnterSpace={() => setActiveView('timeline')}
            />
          )}

          <BottomNav activeView={activeView} onSelectTab={navigateRoot} />
        </div>
      </div>

      {/* Subtle Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-ink text-card text-xs font-medium shadow-lg whitespace-nowrap pointer-events-none"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
