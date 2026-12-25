function normalizeAllergen(allergen) {
  const value = String(allergen).trim().toLowerCase();

  const aliases = {
    peanuts: "peanut",
    tree_nuts: "tree_nut",
    almonds: "almond",
    walnuts: "walnut",
    cashews: "cashew",
    eggs: "egg"
  };

  return aliases[value] || value;
}

export function checkDishEligibility({
  dish,
  restaurant,
  profile = {},
  maxBudget
}) {
  const reasons = [];

  if (!restaurant) reasons.push("restaurant_not_found");
  else if (!restaurant.is_open) reasons.push("restaurant_closed");

  const diet = String(profile.diet ?? "").toLowerCase();

  if (diet === "veg" && dish.veg_type !== "veg") {
  reasons.push("diet_mismatch");
}

if (diet === "non-veg" && dish.veg_type !== "nonveg") {
  reasons.push("diet_mismatch");
}

if (diet === "egg" && !["veg", "egg"].includes(dish.veg_type)) {
  reasons.push("diet_mismatch");
}

  const restricted = (profile.allergens ?? [])
    .map(normalizeAllergen);

  const listed = (dish.allergens ?? [])
    .map(normalizeAllergen);

  if (restricted.some(allergen => listed.includes(allergen))) {
    reasons.push("allergen_match");
  }

  if (profile.jain_friendly === true && dish.jain_friendly !== true) {
    reasons.push("not_jain_friendly");
  }

  if (Number.isFinite(maxBudget) && dish.price > maxBudget) {
    reasons.push("over_budget");
  }

  return {
    eligible: reasons.length === 0,
    reasons
  };
}

export function filterDishes({
  dishes,
  restaurantsById,
  profile = {},
  maxBudget,
  spiceMin,
  spiceMax,
  cuisine
}) {
  return dishes.filter(dish => {
    const restaurant = restaurantsById.get(dish.restaurant_id);

    if (
      cuisine &&
      restaurant?.cuisine?.toLowerCase() !== cuisine.toLowerCase()
    ) {
      return false;
    }

    if (Number.isFinite(spiceMin) && dish.spice_level < spiceMin) {
      return false;
    }

    if (Number.isFinite(spiceMax) && dish.spice_level > spiceMax) {
      return false;
    }

    return checkDishEligibility({
      dish,
      restaurant,
      profile,
      maxBudget
    }).eligible;
  });
}