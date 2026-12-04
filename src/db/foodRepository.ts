import {
  calculateNutrientsForQuantity,
  calculateRecipeNutrition,
  DEFAULT_NUTRITION_SETTINGS,
} from '../lib/food';
import { generateId } from '../lib/uuid';
import type {
  FoodCategory,
  FoodLogRecord,
  FoodUnit,
  MealCategory,
  NutrientValues,
  NutritionSettingsRecord,
  NutritionTargets,
  PersonalFoodRecord,
  PreparationType,
  RecipeIngredientRecord,
  SavedRecipeRecord,
  ServingEquivalent,
  WalkingRecommendationPrefs,
} from '../types/food';
import { db, type FoodEntryRecord } from './dexie';

function isFoodLogRecord(record: FoodEntryRecord): record is FoodLogRecord {
  return 'entryType' in record && record.entryType === 'food_log';
}

export interface PersonalFoodInput {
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
}

export async function listPersonalFoods(): Promise<PersonalFoodRecord[]> {
  const all = await db.foodItems.toArray();
  return all
    .filter((item) => !item.deletedAt)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function createPersonalFood(
  input: PersonalFoodInput,
): Promise<PersonalFoodRecord> {
  const name = input.name.trim();
  if (!name) {
    throw new Error('Food name is required.');
  }
  if (!Number.isFinite(input.referenceQuantity) || input.referenceQuantity <= 0) {
    throw new Error('Reference quantity must be greater than zero.');
  }

  const now = new Date().toISOString();
  const record: PersonalFoodRecord = {
    id: generateId(),
    name,
    category: input.category,
    preparationType: input.preparationType,
    description: input.description?.trim() || undefined,
    referenceQuantity: input.referenceQuantity,
    referenceUnit: input.referenceUnit,
    nutrients: input.nutrients,
    servingEquivalents: input.servingEquivalents,
    sourceNote: input.sourceNote?.trim() || undefined,
    isEstimate: input.isEstimate,
    recipeId: null,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'local',
    deletedAt: null,
  };

  await db.foodItems.put(record);
  return record;
}

export async function updatePersonalFood(
  id: string,
  input: PersonalFoodInput,
): Promise<PersonalFoodRecord> {
  const existing = await db.foodItems.get(id);
  if (!existing) {
    throw new Error('Food item not found.');
  }

  const name = input.name.trim();
  if (!name) {
    throw new Error('Food name is required.');
  }
  if (!Number.isFinite(input.referenceQuantity) || input.referenceQuantity <= 0) {
    throw new Error('Reference quantity must be greater than zero.');
  }

  const updated: PersonalFoodRecord = {
    ...existing,
    name,
    category: input.category,
    preparationType: input.preparationType,
    description: input.description?.trim() || undefined,
    referenceQuantity: input.referenceQuantity,
    referenceUnit: input.referenceUnit,
    nutrients: input.nutrients,
    servingEquivalents: input.servingEquivalents,
    sourceNote: input.sourceNote?.trim() || undefined,
    isEstimate: input.isEstimate,
    updatedAt: new Date().toISOString(),
    syncStatus: 'local',
  };

  await db.foodItems.put(updated);
  return updated;
}

export async function duplicatePersonalFood(
  id: string,
): Promise<PersonalFoodRecord> {
  const existing = await db.foodItems.get(id);
  if (!existing) {
    throw new Error('Food item not found.');
  }

  const now = new Date().toISOString();
  const copy: PersonalFoodRecord = {
    ...existing,
    id: generateId(),
    name: `${existing.name} (Variation)`,
    recipeId: null,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'local',
    deletedAt: null,
  };

  await db.foodItems.put(copy);
  return copy;
}

export async function deletePersonalFood(id: string): Promise<void> {
  // Deleting from My Foods intentionally leaves historical foodEntries snapshots intact.
  await db.foodItems.delete(id);
}

// --- Recipes ---

export interface RecipeDraftIngredient {
  food: PersonalFoodRecord;
  quantity: number;
  unit: FoodUnit;
}

export interface SaveRecipeInput {
  name: string;
  category: FoodCategory;
  preparationType: PreparationType;
  description?: string;
  finalCookedWeight: number;
  finalCookedUnit: 'g' | 'ml';
  ingredients: RecipeDraftIngredient[];
  isApproximate: boolean;
}

export async function listSavedRecipes(): Promise<SavedRecipeRecord[]> {
  const all = await db.savedRecipes.toArray();
  return all
    .filter((r) => !r.deletedAt)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function createRecipeAndSaveToMyFoods(
  input: SaveRecipeInput,
): Promise<{ recipe: SavedRecipeRecord; food: PersonalFoodRecord }> {
  const name = input.name.trim();
  if (!name) {
    throw new Error('Recipe name is required.');
  }
  if (input.ingredients.length === 0) {
    throw new Error('Add at least one ingredient to the recipe.');
  }
  if (!Number.isFinite(input.finalCookedWeight) || input.finalCookedWeight <= 0) {
    throw new Error('Final cooked yield weight must be greater than zero.');
  }

  const now = new Date().toISOString();
  const recipeId = generateId();
  const foodId = generateId();

  const ingredientRecords: RecipeIngredientRecord[] = input.ingredients.map(
    (ing) => {
      const calc = calculateNutrientsForQuantity(
        ing.food,
        ing.quantity,
        ing.unit,
      );
      if (calc.error) {
        throw new Error(calc.error);
      }
      return {
        id: generateId(),
        recipeId,
        foodId: ing.food.id,
        foodNameSnapshot: ing.food.name,
        quantity: ing.quantity,
        unit: ing.unit,
        calculatedNutrients: calc.nutrients,
        hasIncompleteNutrients: calc.hasIncompleteNutrients,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local',
        deletedAt: null,
      };
    },
  );

  const nutrition = calculateRecipeNutrition(
    ingredientRecords,
    input.finalCookedWeight,
  );

  const recipe: SavedRecipeRecord = {
    id: recipeId,
    name,
    category: input.category,
    preparationType: input.preparationType,
    description: input.description?.trim() || undefined,
    finalCookedWeight: input.finalCookedWeight,
    finalCookedUnit: input.finalCookedUnit,
    totalNutrients: nutrition.totalNutrients,
    per100Nutrients: nutrition.per100Nutrients,
    isApproximate: input.isApproximate || nutrition.hasIncompleteNutrients,
    linkedFoodId: foodId,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'local',
    deletedAt: null,
  };

  const food: PersonalFoodRecord = {
    id: foodId,
    name,
    category: input.category,
    preparationType: input.preparationType,
    description: input.description?.trim() || 'Homemade recipe',
    referenceQuantity: 100,
    referenceUnit: input.finalCookedUnit,
    nutrients: nutrition.per100Nutrients,
    servingEquivalents: [],
    sourceNote: `Recipe (${input.finalCookedWeight} ${input.finalCookedUnit} cooked yield)`,
    isEstimate: recipe.isApproximate,
    recipeId,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'local',
    deletedAt: null,
  };

  await db.transaction(
    'rw',
    [db.savedRecipes, db.recipeIngredients, db.foodItems],
    async () => {
      await db.savedRecipes.put(recipe);
      await db.recipeIngredients.bulkPut(ingredientRecords);
      await db.foodItems.put(food);
    },
  );

  return { recipe, food };
}

// --- Daily Food Logs ---

export async function listFoodLogs(): Promise<FoodLogRecord[]> {
  const all = await db.foodEntries.toArray();
  return all
    .filter((entry): entry is FoodLogRecord => isFoodLogRecord(entry) && !entry.deletedAt)
    .sort((a, b) => {
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      if (a.time !== b.time) {
        return b.time.localeCompare(a.time);
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });
}

export interface FoodLogInput {
  food: PersonalFoodRecord;
  quantity: number;
  unit: FoodUnit;
  mealCategory: MealCategory;
  date: string;
  time: string;
}

export async function createFoodLog(input: FoodLogInput): Promise<FoodLogRecord> {
  const calc = calculateNutrientsForQuantity(
    input.food,
    input.quantity,
    input.unit,
  );
  if (calc.error) {
    throw new Error(calc.error);
  }

  const now = new Date().toISOString();
  const record: FoodLogRecord = {
    id: generateId(),
    entryType: 'food_log',
    date: input.date,
    time: input.time,
    mealCategory: input.mealCategory,
    foodId: input.food.id,
    foodNameSnapshot: input.food.name,
    quantity: input.quantity,
    unit: input.unit,
    nutrients: calc.nutrients,
    hasIncompleteNutrients: calc.hasIncompleteNutrients,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'local',
    deletedAt: null,
  };

  await db.foodEntries.put(record);
  return record;
}

export async function updateFoodLog(
  id: string,
  input: FoodLogInput,
): Promise<FoodLogRecord> {
  const existing = await db.foodEntries.get(id);
  if (!existing || !isFoodLogRecord(existing)) {
    throw new Error('Food log entry not found.');
  }

  const calc = calculateNutrientsForQuantity(
    input.food,
    input.quantity,
    input.unit,
  );
  if (calc.error) {
    throw new Error(calc.error);
  }

  const updated: FoodLogRecord = {
    ...existing,
    date: input.date,
    time: input.time,
    mealCategory: input.mealCategory,
    foodId: input.food.id,
    foodNameSnapshot: input.food.name,
    quantity: input.quantity,
    unit: input.unit,
    nutrients: calc.nutrients,
    hasIncompleteNutrients: calc.hasIncompleteNutrients,
    updatedAt: new Date().toISOString(),
    syncStatus: 'local',
  };

  await db.foodEntries.put(updated);
  return updated;
}

export async function deleteFoodLog(id: string): Promise<void> {
  await db.foodEntries.delete(id);
}

// --- Nutrition Settings & Targets ---

export async function getNutritionSettings(): Promise<NutritionSettingsRecord> {
  const stored = await db.nutritionSettings.get('default');
  return stored ?? DEFAULT_NUTRITION_SETTINGS;
}

export async function saveNutritionSettings(
  targets: NutritionTargets,
  walkingPrefs: WalkingRecommendationPrefs,
): Promise<NutritionSettingsRecord> {
  const record: NutritionSettingsRecord = {
    id: 'default',
    targets,
    walkingPrefs,
    updatedAt: new Date().toISOString(),
    syncStatus: 'local',
  };
  await db.nutritionSettings.put(record);
  return record;
}

const PROTEIN_ACK_PREFIX = 'protein_goal_ack:';

export async function isProteinGoalAcknowledged(
  dateISO: string,
): Promise<boolean> {
  const entry = await db.appMeta.get(`${PROTEIN_ACK_PREFIX}${dateISO}`);
  return entry?.value === 'acknowledged';
}

export async function acknowledgeProteinGoal(dateISO: string): Promise<void> {
  await db.appMeta.put({
    key: `${PROTEIN_ACK_PREFIX}${dateISO}`,
    value: 'acknowledged',
    updatedAt: new Date().toISOString(),
  });
}
