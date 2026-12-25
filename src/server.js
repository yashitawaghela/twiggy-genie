
import "dotenv/config";
import express from "express";
import cors from "cors";

import { restaurants, dishes, restaurantById } from "./data.js";
import { checkDishEligibility, filterDishes } from "./policy.js";
import { recommendDishes } from "./recommendation.js";
import { understandFoodRequest } from "./ai/agent.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "twiggy-genie-api" });
});

// Dataset statistics
app.get("/api/stats", (_req, res) => {
  res.json({
    restaurants: restaurants.length,
    dishes: dishes.length,
    cities: [...new Set(restaurants.map(r => r.city))].sort()
  });
});

// Get restaurants
app.get("/api/restaurants", (req, res) => {
  const { city, cuisine, openOnly = "true" } = req.query;

  let rows = restaurants;

  if (city) {
    rows = rows.filter(
      r => r.city.toLowerCase() === String(city).toLowerCase()
    );
  }

  if (cuisine) {
    rows = rows.filter(
      r => r.cuisine.toLowerCase() === String(cuisine).toLowerCase()
    );
  }

  if (openOnly === "true") {
    rows = rows.filter(r => r.is_open);
  }

  res.json({ count: rows.length, restaurants: rows });
});

// Get restaurant by ID
app.get("/api/restaurants/:id", (req, res) => {
  const row = restaurantById.get(req.params.id);

  if (!row) {
    return res.status(404).json({ error: "restaurant_not_found" });
  }

  res.json(row);
});

// Get restaurant menu
app.get("/api/restaurants/:id/menu", (req, res) => {
  const restaurant = restaurantById.get(req.params.id);

  if (!restaurant) {
    return res.status(404).json({ error: "restaurant_not_found" });
  }

  const menu = dishes.filter(d => d.restaurant_id === req.params.id);

  res.json({
    restaurant,
    count: menu.length,
    dishes: menu
  });
});

// Search dishes
app.get("/api/dishes/search", (req, res) => {
  const {
    city,
    diet,
    allergens = "",
    maxBudget,
    spiceMin,
    spiceMax,
    cuisine,
    jainFriendly
  } = req.query;

  const profile = {
    diet: diet ? String(diet).toLowerCase() : undefined,
    allergens: String(allergens)
      .split(",")
      .map(x => x.trim())
      .filter(Boolean),
    jain_friendly: jainFriendly === "true"
  };

  const num = value =>
    value === undefined ? undefined : Number(value);

  const budget = num(maxBudget);
  const minSpice = num(spiceMin);
  const maxS = num(spiceMax);

  if (
    budget !== undefined &&
    (!Number.isFinite(budget) || budget < 0)
  ) {
    return res.status(400).json({ error: "invalid_maxBudget" });
  }

  for (const [key, value] of [
    ["spiceMin", minSpice],
    ["spiceMax", maxS]
  ]) {
    if (
      value !== undefined &&
      (!Number.isInteger(value) || value < 0 || value > 5)
    ) {
      return res.status(400).json({ error: `invalid_${key}` });
    }
  }

  let eligibleRestaurants = restaurants;

  if (city) {
    eligibleRestaurants = eligibleRestaurants.filter(
      r => r.city.toLowerCase() === String(city).toLowerCase()
    );
  }

  const byId = new Map(
    eligibleRestaurants.map(r => [r.id, r])
  );

  const found = filterDishes({
    dishes: dishes.filter(d => byId.has(d.restaurant_id)),
    restaurantsById: byId,
    profile,
    maxBudget: budget,
    spiceMin: minSpice,
    spiceMax: maxS,
    cuisine
  });

  res.json({
    count: found.length,
    applied_filters: {
      city: city ?? null,
      diet: diet ?? null,
      allergens: profile.allergens,
      maxBudget: budget ?? null,
      spiceMin: minSpice ?? null,
      spiceMax: maxS ?? null,
      cuisine: cuisine ?? null,
      jainFriendly: profile.jain_friendly
    },
    dishes: found.map(d => ({
      ...d,
      restaurant: byId.get(d.restaurant_id)
    }))
  });
});

// Get dish by ID
app.get("/api/dishes/:id", (req, res) => {
  const dish = dishes.find(d => d.id === req.params.id);

  if (!dish) {
    return res.status(404).json({ error: "dish_not_found" });
  }

  res.json({
    ...dish,
    restaurant: restaurantById.get(dish.restaurant_id) ?? null
  });
});

// Validate a dish
app.post("/api/validate-item", (req, res) => {
  const { dishId, profile = {}, maxBudget } = req.body ?? {};

  const dish = dishes.find(d => d.id === dishId);

  if (!dish) {
    return res.status(404).json({ error: "dish_not_found" });
  }

  const restaurant = restaurantById.get(dish.restaurant_id);

  const result = checkDishEligibility({
    dish,
    restaurant,
    profile,
    maxBudget: Number.isFinite(maxBudget)
      ? maxBudget
      : undefined
  });

  res.json({
    dishId,
    restaurantId: restaurant?.id,
    ...result
  });
});

// Standard recommendations API
app.get("/api/recommendations", (req, res) => {
  const {
    city,
    diet,
    allergens = "",
    maxBudget,
    spicePreference,
    cuisine,
    jainFriendly,
    limit = "10"
  } = req.query;

  const budget = maxBudget === undefined
    ? undefined
    : Number(maxBudget);

  const spice = spicePreference === undefined
    ? undefined
    : Number(spicePreference);

  const resultLimit = Number(limit);

  if (
    budget !== undefined &&
    (!Number.isFinite(budget) || budget < 0)
  ) {
    return res.status(400).json({ error: "invalid_maxBudget" });
  }

  if (
    spice !== undefined &&
    (!Number.isInteger(spice) || spice < 0 || spice > 5)
  ) {
    return res.status(400).json({ error: "invalid_spicePreference" });
  }

  if (
    !Number.isInteger(resultLimit) ||
    resultLimit < 1 ||
    resultLimit > 50
  ) {
    return res.status(400).json({ error: "invalid_limit" });
  }

  const candidateRestaurants = restaurants.filter(r =>
    !city || r.city.toLowerCase() === String(city).toLowerCase()
  );

  const restaurantMap = new Map(
    candidateRestaurants.map(r => [r.id, r])
  );

  const candidateDishes = dishes.filter(d =>
    restaurantMap.has(d.restaurant_id)
  );

  const profile = {
    diet: diet ? String(diet).toLowerCase() : undefined,
    allergens: String(allergens)
      .split(",")
      .map(a => a.trim())
      .filter(Boolean),
    jain_friendly: jainFriendly === "true"
  };

  const eligibleDishes = filterDishes({
    dishes: candidateDishes,
    restaurantsById: restaurantMap,
    profile,
    maxBudget: budget
  });

  const recommendations = recommendDishes({
    dishes: eligibleDishes,
    restaurantsById: restaurantMap,
    profile,
    maxBudget: budget,
    spicePreference: spice,
    cuisine,
    limit: resultLimit
  });

  res.json({
    count: recommendations.length,
    applied_filters: {
      city: city ?? null,
      diet: diet ?? null,
      allergens: profile.allergens,
      maxBudget: budget ?? null,
      spicePreference: spice ?? null,
      cuisine: cuisine ?? null,
      jainFriendly: profile.jain_friendly
    },
    recommendations
  });
});

// AI-powered natural language recommendations
app.post("/api/chat", async (req, res, next) => {
  try {
    const { message } = req.body ?? {};

    // Validate user input
    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 1000
    ) {
      return res.status(400).json({
        error: "Please provide a valid food request (maximum 1000 characters)."
      });
    }

    // Step 1: Extract preferences
    const preferences = await understandFoodRequest(message);

    // Step 2: Detect requested-item allergy conflicts
    const requestedItem = String(
      preferences.itemName || ""
    ).toLowerCase();

    const allergenFoodTerms = {
      shellfish: [
        "prawn", "prawns", "shrimp", "shrimps",
        "crab", "lobster", "mussel", "mussels",
        "oyster", "oysters", "clam", "clams",
        "scallop", "scallops"
      ],

      egg: [
        "egg", "eggs", "omelette", "omelet",
        "boiled egg", "egg fried rice", "egg curry"
      ],

      peanut: [
        "peanut", "peanuts", "groundnut",
        "groundnuts", "moongfali"
      ],

      dairy: [
        "milk", "paneer", "cheese", "butter",
        "cream", "curd", "yogurt", "yoghurt",
        "ghee", "whey"
      ],

      tree_nut: [
      "almond", "almonds",
      "cashew", "cashews", "kaju",
      "walnut", "walnuts", "akhrot",
      "pistachio", "pistachios", "pista",
      "hazelnut", "hazelnuts",
      "pecan", "pecans",
      "brazil nut", "macadamia"
      ],

      gluten: [
        "wheat", "maida", "barley", "rye",
        "semolina", "durum", "naan", "bread",
        "pasta"
      ],

      soy: [
        "soy", "soya", "tofu", "soybean",
        "soybeans", "edamame", "tempeh"
      ]
    };

    const requestedAllergens = Array.isArray(preferences.allergens)
      ? preferences.allergens
      : [];

    const conflictingAllergens = requestedAllergens.filter(allergen => {
      const terms = allergenFoodTerms[allergen] || [];

      return terms.some(term =>
        new RegExp(
          `\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
          "i"
        ).test(requestedItem)
      );
    });

    if (conflictingAllergens.length > 0) {
      return res.json({
        success: true,
        needs_clarification: false,
        safety_conflict: true,
        conflicting_allergens: conflictingAllergens,
        message:
          "The requested dish may conflict with your stated food allergy. I can't recommend it. Please choose a different dish.",
        preferences,
        count: 0,
        recommendations: []
      });
    }

    // Step 3: Ask for city if missing
    if (!preferences.city) {
      return res.json({
        success: true,
        needs_clarification: true,
        safety_conflict: false,
        message: "Which city should I search in?",
        preferences
      });
    }

    // Step 4: Find restaurants in the requested city
    const candidateRestaurants = restaurants.filter(
      r => r.city.toLowerCase() === preferences.city.toLowerCase()
    );

    const restaurantMap = new Map(
      candidateRestaurants.map(r => [r.id, r])
    );

    // Step 5: Get dishes from those restaurants
    const candidateDishes = dishes.filter(
      d => restaurantMap.has(d.restaurant_id)
    );

    // Step 6: Apply deterministic dietary and allergen filters
    const profile = {
      diet: preferences.diet ?? undefined,
      allergens: preferences.allergens,
      jain_friendly: preferences.jainFriendly === true
    };

    const eligibleDishes = filterDishes({
      dishes: candidateDishes,
      restaurantsById: restaurantMap,
      profile,
      maxBudget: preferences.maxBudget ?? undefined
    });

    // Step 7: Rank eligible dishes
    // Step 7: Rank eligible dishes
const recommendations = recommendDishes({
  dishes: eligibleDishes,
  restaurantsById: restaurantMap,
  profile,
  maxBudget: preferences.maxBudget ?? undefined,
  spicePreference: preferences.spicePreference ?? undefined,
  cuisine: preferences.cuisine ?? undefined,
  requestedItem: preferences.itemName,
  limit: 10
});
    // Step 8: Return results
    return res.json({
      success: true,
      needs_clarification: false,
      safety_conflict: false,
      message: recommendations.length
        ? "Here are your food recommendations!"
        : "Sorry, I couldn't find matching dishes. Try changing your preferences.",
      preferences,
      count: recommendations.length,
      recommendations
    });

  } catch (error) {
    next(error);
  }
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);

  res.status(500).json({
    error: "internal_server_error"
  });
});

// Start server
app.listen(PORT, () => {
  console.log(
    `Twiggy Genie API running at http://localhost:${PORT}`
  );
});
