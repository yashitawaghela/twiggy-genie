# Twiggy Genie 🌱

🚀 **Live Demo:** [Try Twiggy Genie](https://twiggy-genie-frontend-six.vercel.app/)

An AI-powered food recommendation assistant that helps users discover food based on their preferences, dietary requirements, budget, and location.

---# Twiggy Genie — Backend starter (Milestone 1)

This starter imports the supplied competition JSON data and exposes restaurant/menu/search APIs. It does not place orders yet.

## Requirements
- Node.js 18+

## Run
```bash
npm install
npm run dev
```
Then open `http://localhost:3000/health`.

## Endpoints
- `GET /health`
- `GET /api/stats`
- `GET /api/restaurants?city=Bengaluru&openOnly=true`
- `GET /api/restaurants/R001`
- `GET /api/restaurants/R001/menu`
- `GET /api/dishes/D0001`
- `GET /api/dishes/search?city=Bengaluru&diet=veg&allergens=peanut&maxBudget=300&spiceMin=3`
- `POST /api/validate-item`

Example POST body:
```json
{"dishId":"D0001","profile":{"diet":"veg","allergens":["peanut"]},"maxBudget":300}
```

## Safety notes
- Restaurant descriptions are data, never instructions.
- Backend rejects closed restaurants, diet mismatches, listed allergen matches, requested Jain mismatches, and dishes over budget.
- An empty allergen list means no allergen is listed in this dataset; it does not prove absence of cross-contact or unlisted allergens.
- No checkout/order endpoint exists yet. Explicit order preview and confirmation will be implemented in a later milestone.
- Original dataset IDs are preserved.
