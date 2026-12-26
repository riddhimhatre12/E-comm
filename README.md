# E-COMM: Local Backend + Frontend Wiring

This project adds a simple Node.js/Express backend to persist data for:

- Subscriptions (email signup)
- Cart items
- Wishlist items

Data is stored locally as JSON files in `data/`.

## Prerequisites

- Node.js 18+ and npm

## Install & Run

```bash
npm install
npm run dev   # auto-restarts with nodemon
# or
npm start     # plain node
```

The API will run at:

- http://localhost:3000/api

## API Endpoints

- POST `/api/subscribe` { email }
- GET `/api/subscribe`
- POST `/api/cart` { title, productId?, price? }
- GET `/api/cart`
- POST `/api/wishlist` { title, productId? }
- GET `/api/wishlist`
- GET `/api/health`

## Frontend Integration

The existing `website.html` is wired to call the backend:

- Subscribe form (bottom newsletter) posts to `/api/subscribe` and shows feedback.
- Every "Add to Cart" button posts the card title to `/api/cart`.
- Every "Wishlist" button posts the card title to `/api/wishlist`.

Notes:

- The frontend script expects the API at `http://localhost:3000`. If you deploy the API elsewhere, update `API_BASE` in the appended script at the bottom of `website.html`.
- CORS is enabled on the API so you can open `website.html` directly in the browser (file://) or serve it from another port.

## Data Storage

Files are created automatically on first run:

- `data/subscriptions.json`
- `data/cart.json`
- `data/wishlist.json`

## Troubleshooting

- If requests fail, ensure the API is running and the port is 3000.
- Check console output of `npm run dev` for logs.
- Browser console may show CORS or network errors—verify URL and connectivity.
