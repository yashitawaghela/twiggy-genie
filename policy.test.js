import test from 'node:test';
import assert from 'node:assert/strict';
import { restaurants, dishes, restaurantById } from './src/data.js';
import { checkDishEligibility, filterDishes } from './src/policy.js';
test('loads original dataset counts and IDs', () => {
  assert.equal(restaurants.length, 120); assert.equal(dishes.length, 3000);
  assert.ok(restaurantById.has('R001')); assert.ok(dishes.some(d => d.id === 'D0001'));
});
test('vegetarian profile excludes egg and nonveg dishes', () => {
  const rows = filterDishes({ dishes, restaurantsById: restaurantById, profile: { diet: 'veg' } });
  assert.ok(rows.every(d => d.veg_type === 'veg'));
});
test('listed allergen match is rejected', () => {
  const dish = dishes.find(d => d.allergens.includes('peanut'));
  const result = checkDishEligibility({ dish, restaurant: restaurantById.get(dish.restaurant_id), profile: { allergens: ['peanut'] } });
  assert.equal(result.eligible, false); assert.ok(result.reasons.includes('allergen_match'));
});
test('closed restaurant is rejected', () => {
  const restaurant = restaurants.find(r => !r.is_open);
  const dish = dishes.find(d => d.restaurant_id === restaurant.id);
  const result = checkDishEligibility({ dish, restaurant });
  assert.equal(result.eligible, false); assert.ok(result.reasons.includes('restaurant_closed'));
});
test('budget is a hard cap', () => {
  const dish = dishes.find(d => d.price > 300);
  const result = checkDishEligibility({ dish, restaurant: restaurantById.get(dish.restaurant_id), maxBudget: 300 });
  assert.equal(result.eligible, false); assert.ok(result.reasons.includes('over_budget'));
});
