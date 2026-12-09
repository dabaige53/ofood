export type OwnerKey = 'wife' | 'husband';
export type TodoOwnerKey = OwnerKey | 'both';
export type MealType = '早餐' | '午餐' | '晚餐' | '加餐';
export type DishCategory = 'meat' | 'veg' | 'light';
export type TodoHorizon = 'today' | 'tomorrow' | 'week' | 'later';
export type ActiveView =
  | 'timeline'
  | 'recognition'
  | 'menu'
  | 'recipe'
  | 'confirmed'
  | 'todos'
  | 'invite';

export interface CoupleProfile {
  myName: string;
  partnerName: string;
  inviteCode: string;
  isBound: boolean;
  dailyKcalTarget: number;
}

export interface MealLog {
  id: string;
  title: string;
  mealType: MealType;
  time: string;
  kcal: number;
  protein: number;
  carb: number;
  fat: number;
  owner: OwnerKey;
  image: string;
}

export interface DayDietData {
  date: string;
  dayNum: string;
  weekdayShort: string;
  weekdayLabel: string;
  meals: MealLog[];
}

export interface IngredientItem {
  name: string;
  amount: string;
}

export interface RecipeStep {
  image: string;
  title: string;
  description: string;
}

export interface DishRecipe {
  id: string;
  title: string;
  category: DishCategory;
  kcal: number;
  time: string;
  chef: OwnerKey;
  chefBadgeTitle: string;
  image: string;
  ingredients: IngredientItem[];
  steps: RecipeStep[];
}

export interface TodoItem {
  id: string;
  title: string;
  time: string;
  owner: TodoOwnerKey;
  horizon: TodoHorizon;
  done: boolean;
}

export interface PendingRecognition {
  image: string;
  title: string;
  mealType: MealType;
  time: string;
  baseKcal: number;
  baseProtein: number;
  baseCarb: number;
  baseFat: number;
}

export interface ConfirmedMenuRecord {
  date: string;
  dishIds: string[];
  confirmedAt: string;
  todoSynced: boolean;
  todoHorizon?: 'today' | 'tomorrow';
}

