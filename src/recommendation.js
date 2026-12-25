
// Twiggy Genie - Intelligent Recommendation Engine

export function recommendDishes({
  dishes,
  restaurantsById,
  profile = {},
  maxBudget,
  spicePreference,
  cuisine,
  requestedItem,
  limit = 10
}) {
  const results = [];

  // Normalize requested dish name
  const normalize = value =>
    String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

  const requested = normalize(requestedItem);

  // Generic meal requests should not restrict dish names
  const genericRequests = [
    "lunch",
    "dinner",
    "breakfast",
    "snacks",
    "food",
    "meal",
    "somethingtoeat"
  ];

  const specificDishRequested =
    requested &&
    !genericRequests.includes(requested);

  for (const dish of dishes) {
    const restaurant = restaurantsById.get(dish.restaurant_id);

    // 1. Match the requested dish
    if (specificDishRequested) {
      const dishName = normalize(dish.name);

      if (!dishName.includes(requested)) continue;
    }

    // 2. Check restaurant availability
    if (!restaurant || !restaurant.is_open) continue;

    // 3. Check dietary preference
    if (
      profile.diet === "veg" &&
      dish.veg_type !== "veg"
    ) continue;

    // 4. Check allergies
    const restricted = (profile.allergens || [])
      .map(a => a.toLowerCase());

    const dishAllergens = (dish.allergens || [])
      .map(a => a.toLowerCase());

    if (restricted.some(a => dishAllergens.includes(a))) {
      continue;
    }

    // 5. Check Jain preference
    if (
      profile.jain_friendly === true &&
      dish.jain_friendly !== true
    ) continue;

    // 6. Check budget
    if (
      Number.isFinite(maxBudget) &&
      dish.price > maxBudget
    ) continue;

    let score = 0;
    const reasons = [];

    // 7. Dish rating
    score += Number(dish.rating || 0) * 10;
    reasons.push("Good dish rating");

    // 8. Restaurant rating
    score += Number(restaurant.rating || 0) * 5;
    reasons.push("Well-rated restaurant");

    // 9. Spice preference
    if (Number.isFinite(spicePreference)) {
      const difference = Math.abs(
        dish.spice_level - spicePreference
      );

      score += Math.max(0, 20 - difference * 5);

      if (difference === 0) {
        reasons.push("Matches your spice preference");
      }
    }

    // 10. Cuisine preference
    if (
      cuisine &&
      restaurant.cuisine?.toLowerCase() === cuisine.toLowerCase()
    ) {
      score += 15;
      reasons.push("Matches your cuisine preference");
    }

    // 11. Preparation time
    score += Math.max(0, 15 - dish.prep_minutes / 2);

    results.push({
      dish,
      restaurant,
      score: Number(score.toFixed(2)),
      reasons
    });
  }

  // Highest score first
  results.sort((a, b) => b.score - a.score);

  return results.slice(0, limit);
}
