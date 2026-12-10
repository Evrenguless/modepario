# MODEPARIO Storefront

MODEPARIO is being moved from a single-file mockup to a multi-route Next.js application written in TypeScript and React.

## Local development

- Node.js 20.9 or newer
- npm 10 or newer

```sh
npm install
npm run dev
```

Open `http://localhost:3000`.

## Structure

- `src/app`: home, collection, product, cart, metadata, and API routes
- `src/components`: shared storefront and purchase UI
- `src/data`: product catalog and collection definitions
- `src/lib`: browser cart utilities and commerce integration boundaries
- `public/assets`: local editorial and product imagery

The current cart is a UI preview persisted in the browser. Product URLs are generated from the product catalog and shared between cards, related items, and cart lines. Payment, inventory, customer accounts, and order creation are intentionally not represented as live until the store chooses a commerce provider or backend. The app uses product-specific routes so each product card and related-product card resolves to that product's own URL.

## Production deployment

Deploy as a Node.js application (for example, Vercel or a Node.js host). The old standalone HTML is being retained only as a temporary reference until the new app is deployed.
