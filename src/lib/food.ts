import type {
  DailyNutritionSummary,
  FoodCategory,
  FoodLogRecord,
  FoodUnit,
  MealCategory,
  NutrientValues,
  NutritionSettingsRecord,
  PeriodNutritionAverage,
  PersonalFoodRecord,
  PreparationType,
  RecipeIngredientRecord,
  WalkingRecommendation,
} from '../types/food';
import { addDaysISO, formatLocalDateISO } from './sleep.ts';

export const FOOD_CATEGORIES: { value: FoodCategory; label: string }[] = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'non-vegetarian', label: 'Non-Vegetarian' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'fruits', label: 'Fruits' },
  { value: 'vegetables', label: 'Vegetables' },
  { value: 'grains', label: 'Grains' },
  { value: 'snacks', label: 'Snacks' },
  { value: 'beverages', label: 'Beverages' },
  { value: 'others', label: 'Others' },
];

export const PREPARATION_TYPES: { value: PreparationType; label: string }[] = [
  { value: 'homemade', label: 'Homemade' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'cooked', label: 'Cooked' },
  { value: 'grilled', label: 'Grilled' },
  { value: 'boiled', label: 'Boiled' },
  { value: 'fried', label: 'Fried' },
  { value: 'raw', label: 'Raw' },
];

export const MEAL_CATEGORIES: { value: MealCategory; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'evening_snacks', label: 'Evening Snacks' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'other', label: 'Other' },
];

export const FOOD_UNITS: { value: FoodUnit; label: string }[] = [
  { value: 'g', label: 'Grams (g)' },
  { value: 'ml', label: 'Milliliters (ml)' },
  { value: 'piece', label: 'Piece(s)' },
  { value: 'bowl', label: 'Bowl(s)' },
  { value: 'serving', label: 'Serving(s)' },
];

export const NUTRIENT_META: {
  key: keyof NutrientValues;
  label: string;
  unit: string;
  beginnerTip: string;
}[] = [
  {
    key: 'calories',
    label: 'Calories',
    unit: 'kcal',
    beginnerTip: 'Total energy your body gets from food and drinks.',
  },
  {
    key: 'protein',
    label: 'Protein',
    unit: 'g',
    beginnerTip: 'Builds and repairs muscles, tissues, enzymes, and keeps you full.',
  },
  {
    key: 'carbs',
    label: 'Carbohydrates',
    unit: 'g',
    beginnerTip: 'Your body’s primary quick energy source for brain and workouts.',
  },
  {
    key: 'fat',
    label: 'Total Fat',
    unit: 'g',
    beginnerTip: 'Supports hormone health, nutrient absorption, and long-lasting energy.',
  },
  {
    key: 'fiber',
    label: 'Fiber',
    unit: 'g',
    beginnerTip: 'Aids digestion, gut health, and steady blood sugar levels.',
  },
  {
    key: 'sugar',
    label: 'Sugar',
    unit: 'g',
    beginnerTip: 'Simple carbs that digest quickly; helpful to keep moderate.',
  },
];

export const DEFAULT_NUTRITION_SETTINGS: NutritionSettingsRecord = {
  id: 'default',
  targets: {
    calories: null,
    protein: null,
    carbs: null,
    fat: null,
  },
  walkingPrefs: {
    enabled: true,
    baselineSteps: 6000,
    stepsPer100Kcal: 2000,
    minHistoricalDays: 3,
  },
  updatedAt: new Date(0).toISOString(),
  syncStatus: 'local',
};

const NUTRIENT_KEYS: (keyof NutrientValues)[] = [
  'calories',
  'protein',
  'carbs',
  'fat',
  'fiber',
  'sugar',
];

export function emptyNutrients(): NutrientValues {
  return {
    calories: null,
    protein: null,
    carbs: null,
    fat: null,
    fiber: null,
    sugar: null,
  };
}

export function roundNutrient(value: number): number {
  return Math.round(value * 10) / 10;
}

export function getSupportedUnitsForFood(food: PersonalFoodRecord): FoodUnit[] {
  const units = new Set<FoodUnit>([food.referenceUnit]);

  if (food.referenceUnit === 'g' || food.referenceUnit === 'ml') {
    for (const eq of food.servingEquivalents) {
      if (eq.baseUnit === food.referenceUnit && eq.amount > 0) {
        units.add(eq.unit);
      }
    }
  } else {
    for (const eq of food.servingEquivalents) {
      if (eq.unit === food.referenceUnit && eq.amount > 0) {
        units.add(eq.baseUnit);
      }
    }
  }

  return Array.from(units);
}

export function resolveQuantityFactor(
  food: PersonalFoodRecord,
  enteredQuantity: number,
  enteredUnit: FoodUnit,
): { factor: number; error?: string } {
  if (!Number.isFinite(enteredQuantity) || enteredQuantity <= 0) {
    return { factor: 0, error: 'Quantity must be greater than zero.' };
  }
  if (!Number.isFinite(food.referenceQuantity) || food.referenceQuantity <= 0) {
    return { factor: 0, error: 'Food reference quantity must be greater than zero.' };
  }

  if (enteredUnit === food.referenceUnit) {
    return { factor: enteredQuantity / food.referenceQuantity };
  }

  if (
    (enteredUnit === 'g' && food.referenceUnit === 'ml') ||
    (enteredUnit === 'ml' && food.referenceUnit === 'g')
  ) {
    return {
      factor: 0,
      error: 'Cannot convert between grams (g) and milliliters (ml).',
    };
  }

  if (
    (food.referenceUnit === 'g' || food.referenceUnit === 'ml') &&
    (enteredUnit === 'piece' || enteredUnit === 'bowl' || enteredUnit === 'serving')
  ) {
    const eq = food.servingEquivalents.find(
      (item) => item.unit === enteredUnit && item.baseUnit === food.referenceUnit,
    );
    if (!eq || eq.amount <= 0) {
      return {
        factor: 0,
        error: `No ${enteredUnit} equivalent in ${food.referenceUnit} is defined for ${food.name}.`,
      };
    }
    return { factor: (enteredQuantity * eq.amount) / food.referenceQuantity };
  }

  if (
    (food.referenceUnit === 'piece' ||
      food.referenceUnit === 'bowl' ||
      food.referenceUnit === 'serving') &&
    (enteredUnit === 'g' || enteredUnit === 'ml')
  ) {
    const eq = food.servingEquivalents.find(
      (item) => item.unit === food.referenceUnit && item.baseUnit === enteredUnit,
    );
    if (!eq || eq.amount <= 0) {
      return {
        factor: 0,
        error: `No ${enteredUnit} equivalent is defined for ${food.name}.`,
      };
    }
    const referenceInBase = food.referenceQuantity * eq.amount;
    return { factor: enteredQuantity / referenceInBase };
  }

  return {
    factor: 0,
    error: `Cannot convert from ${enteredUnit} to ${food.referenceUnit} without an explicit serving equivalent.`,
  };
}

export function calculateNutrientsForQuantity(
  food: PersonalFoodRecord,
  enteredQuantity: number,
  enteredUnit: FoodUnit,
): {
  nutrients: NutrientValues;
  hasIncompleteNutrients: boolean;
  error?: string;
} {
  const { factor, error } = resolveQuantityFactor(food, enteredQuantity, enteredUnit);
  if (error) {
    return {
      nutrients: emptyNutrients(),
      hasIncompleteNutrients: true,
      error,
    };
  }

  const nutrients = emptyNutrients();
  let hasIncompleteNutrients = false;

  for (const key of NUTRIENT_KEYS) {
    const stored = food.nutrients[key];
    if (stored === null || stored === undefined) {
      nutrients[key] = null;
      hasIncompleteNutrients = true;
    } else {
      nutrients[key] = roundNutrient(stored * factor);
    }
  }

  return { nutrients, hasIncompleteNutrients };
}

export function calculateRecipeNutrition(
  ingredients: Pick<RecipeIngredientRecord, 'calculatedNutrients'>[],
  finalCookedWeight: number,
): {
  totalNutrients: NutrientValues;
  per100Nutrients: NutrientValues;
  hasIncompleteNutrients: boolean;
} {
  const totalNutrients = emptyNutrients();
  const per100Nutrients = emptyNutrients();
  let hasIncompleteNutrients = false;

  for (const key of NUTRIENT_KEYS) {
    let sum: number | null = null;
    for (const ing of ingredients) {
      const val = ing.calculatedNutrients[key];
      if (val === null || val === undefined) {
        hasIncompleteNutrients = true;
      } else {
        sum = (sum ?? 0) + val;
      }
    }
    totalNutrients[key] = sum === null ? null : roundNutrient(sum);
    per100Nutrients[key] =
      sum !== null && finalCookedWeight > 0
        ? roundNutrient((100 / finalCookedWeight) * sum)
        : null;
  }

  return {
    totalNutrients,
    per100Nutrients,
    hasIncompleteNutrients,
  };
}

export function calculateDailyNutritionTotals(
  logs: FoodLogRecord[],
  dateISO: string,
): DailyNutritionSummary {
  const dayLogs = logs.filter((log) => log.date === dateISO);
  const totals = emptyNutrients();
  const incompleteFields: Record<keyof NutrientValues, boolean> = {
    calories: false,
    protein: false,
    carbs: false,
    fat: false,
    fiber: false,
    sugar: false,
  };
  let hasIncompleteEntries = false;

  for (const log of dayLogs) {
    if (log.hasIncompleteNutrients) {
      hasIncompleteEntries = true;
    }
    for (const key of NUTRIENT_KEYS) {
      const value = log.nutrients[key];
      if (value === null || value === undefined) {
        incompleteFields[key] = true;
        hasIncompleteEntries = true;
      } else {
        totals[key] = roundNutrient((totals[key] ?? 0) + value);
      }
    }
  }

  return {
    date: dateISO,
    totals,
    incompleteFields,
    entriesCount: dayLogs.length,
    hasIncompleteEntries,
  };
}

export function getPeriodNutritionAverage(
  logs: FoodLogRecord[],
  daysBack: number,
  referenceDate: Date = new Date(),
): PeriodNutritionAverage {
  const todayISO = formatLocalDateISO(referenceDate);
  const startISO = addDaysISO(todayISO, -(daysBack - 1));

  const datesWithLogs = new Set<string>();
  for (const log of logs) {
    if (log.date >= startISO && log.date <= todayISO) {
      datesWithLogs.add(log.date);
    }
  }

  const daySummaries = Array.from(datesWithLogs).map((d) =>
    calculateDailyNutritionTotals(logs, d),
  );

  const averages = emptyNutrients();
  for (const key of NUTRIENT_KEYS) {
    let sum = 0;
    let count = 0;
    for (const summary of daySummaries) {
      const val = summary.totals[key];
      if (val !== null) {
        sum += val;
        count += 1;
      }
    }
    averages[key] = count > 0 ? roundNutrient(sum / count) : null;
  }

  return {
    daysWithData: daySummaries.length,
    averages,
  };
}

export function getDailyNutritionSeries(
  logs: FoodLogRecord[],
  daysBack: number,
  referenceDate: Date = new Date(),
): DailyNutritionSummary[] {
  const todayISO = formatLocalDateISO(referenceDate);
  const series: DailyNutritionSummary[] = [];

  for (let offset = -(daysBack - 1); offset <= 0; offset += 1) {
    const dateISO = addDaysISO(todayISO, offset);
    series.push(calculateDailyNutritionTotals(logs, dateISO));
  }

  return series;
}

export function getWalkingRecommendation(
  logs: FoodLogRecord[],
  settings: NutritionSettingsRecord,
  referenceDate: Date = new Date(),
): WalkingRecommendation {
  const prefs = settings.walkingPrefs;
  const todayISO = formatLocalDateISO(referenceDate);
  const todaySummary = calculateDailyNutritionTotals(logs, todayISO);
  const todayCalories = todaySummary.totals.calories ?? 0;

  const assumptions = `Assumes a ${prefs.baselineSteps.toLocaleString()} step baseline adjusted by ${prefs.stepsPer100Kcal.toLocaleString()} steps per 100 kcal difference from your historical daily average. Actual energy expenditure varies by body weight, pace, terrain, and metabolism.`;

  if (!prefs.enabled) {
    return {
      available: false,
      suggestedSteps: null,
      historicalAvgCalories: null,
      historicalDaysCount: 0,
      todayCalories,
      reason: 'Walking recommendations are turned off in Food Settings.',
      assumptions,
    };
  }

  // Gather historical days strictly before today that have recorded calorie data
  const historicalDates = new Set<string>();
  for (const log of logs) {
    if (log.date < todayISO && log.nutrients.calories !== null) {
      historicalDates.add(log.date);
    }
  }

  if (historicalDates.size < prefs.minHistoricalDays) {
    return {
      available: false,
      suggestedSteps: null,
      historicalAvgCalories: null,
      historicalDaysCount: historicalDates.size,
      todayCalories,
      reason: `Personalized recommendation requires at least ${prefs.minHistoricalDays} previous days of calorie data (${historicalDates.size} logged so far).`,
      assumptions,
    };
  }

  let histTotal = 0;
  for (const date of historicalDates) {
    const summary = calculateDailyNutritionTotals(logs, date);
    histTotal += summary.totals.calories ?? 0;
  }
  const historicalAvgCalories = Math.round(histTotal / historicalDates.size);

  if (referenceDate.getHours() < 12) {
    return {
      available: false,
      suggestedSteps: null,
      historicalAvgCalories,
      historicalDaysCount: historicalDates.size,
      todayCalories,
      reason:
        'Walking recommendations appear after 12:00 PM once your morning/midday meals are logged.',
      assumptions,
    };
  }

  if (todayCalories <= 0) {
    return {
      available: false,
      suggestedSteps: null,
      historicalAvgCalories,
      historicalDaysCount: historicalDates.size,
      todayCalories,
      reason: 'Log your meals today to generate a walking target.',
      assumptions,
    };
  }

  const calorieDelta = todayCalories - historicalAvgCalories;
  const rawSteps =
    prefs.baselineSteps + Math.round((calorieDelta / 100) * prefs.stepsPer100Kcal);
  const suggestedSteps = Math.max(3000, Math.min(18000, rawSteps));

  return {
    available: true,
    suggestedSteps,
    historicalAvgCalories,
    historicalDaysCount: historicalDates.size,
    todayCalories,
    reason: `Based on your food intake (${Math.round(todayCalories)} kcal so far) and your ${historicalDates.size}-day average (${historicalAvgCalories} kcal/day), consider aiming for approximately ${suggestedSteps.toLocaleString()} steps today.`,
    assumptions,
  };
}

export function formatNutrientValue(
  value: number | null,
  unit: string,
): string {
  if (value === null || value === undefined) {
    return '—';
  }
  const formatted = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return `${formatted} ${unit}`;
}

export function shouldShowProteinGoalPopup(params: {
  isToday: boolean;
  currentProtein: number | null;
  targetProtein: number | null;
  acknowledgedToday: boolean;
}): boolean {
  if (!params.isToday || params.acknowledgedToday) {
    return false;
  }
  if (
    params.targetProtein === null ||
    params.targetProtein <= 0 ||
    params.currentProtein === null
  ) {
    return false;
  }
  return params.currentProtein >= params.targetProtein;
}
