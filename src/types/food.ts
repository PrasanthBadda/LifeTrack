import type { BaseRecord } from '../db/dexie';

export type FoodUnit = 'g' | 'ml' | 'piece' | 'bowl' | 'serving';

export type ServingEquivalentUnit = 'piece' | 'bowl' | 'serving';

export type FoodCategory =
  | 'vegetarian'
  | 'non-vegetarian'
  | 'dairy'
  | 'fruits'
  | 'vegetables'
  | 'grains'
  | 'snacks'
  | 'beverages'
  | 'others';

export type PreparationType =
  | 'homemade'
  | 'restaurant'
  | 'fried'
  | 'grilled'
  | 'boiled'
  | 'raw'
  | 'cooked';

export type MealCategory =
  | 'breakfast'
  | 'lunch'
  | 'evening_snacks'
  | 'dinner'
  | 'other';

export interface NutrientValues {
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  fiber: number | null;
  sugar: number | null;
}

export interface ServingEquivalent {
  unit: ServingEquivalentUnit;
  amount: number;
  baseUnit: 'g' | 'ml';
}

export interface PersonalFoodRecord extends BaseRecord {
  name: string;
  category: FoodCategory;
  preparationType: PreparationType;
  description?: string;
  referenceQuantity: number;
  referenceUnit: FoodUnit;
  nutrients: NutrientValues;
  servingEquivalents: ServingEquivalent[];
  sourceNote?: string;
  isEstimate: boolean;
  recipeId?: string | null;
}

export interface FoodLogRecord extends BaseRecord {
  entryType: 'food_log';
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
  mealCategory: MealCategory;
  foodId: string;
  foodNameSnapshot: string;
  quantity: number;
  unit: FoodUnit;
  nutrients: NutrientValues;
  hasIncompleteNutrients: boolean;
}

export interface RecipeIngredientRecord extends BaseRecord {
  recipeId: string;
  foodId: string;
  foodNameSnapshot: string;
  quantity: number;
  unit: FoodUnit;
  calculatedNutrients: NutrientValues;
  hasIncompleteNutrients: boolean;
}

export interface SavedRecipeRecord extends BaseRecord {
  name: string;
  category: FoodCategory;
  preparationType: PreparationType;
  description?: string;
  finalCookedWeight: number;
  finalCookedUnit: 'g' | 'ml';
  totalNutrients: NutrientValues;
  per100Nutrients: NutrientValues;
  isApproximate: boolean;
  linkedFoodId?: string | null;
}

export interface NutritionTargets {
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
}

export interface WalkingRecommendationPrefs {
  enabled: boolean;
  baselineSteps: number;
  stepsPer100Kcal: number;
  minHistoricalDays: number;
}

export interface NutritionSettingsRecord {
  id: 'default';
  targets: NutritionTargets;
  walkingPrefs: WalkingRecommendationPrefs;
  updatedAt: string;
  syncStatus: 'local' | 'pending' | 'synced';
}

export interface DailyNutritionSummary {
  date: string;
  totals: NutrientValues;
  incompleteFields: Record<keyof NutrientValues, boolean>;
  entriesCount: number;
  hasIncompleteEntries: boolean;
}

export interface PeriodNutritionAverage {
  daysWithData: number;
  averages: NutrientValues;
}

export interface WalkingRecommendation {
  available: boolean;
  suggestedSteps: number | null;
  historicalAvgCalories: number | null;
  historicalDaysCount: number;
  todayCalories: number;
  reason: string;
  assumptions: string;
}
