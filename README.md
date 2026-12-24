# Arihant Auto Mobiles

An auto parts store you shop by taking a car apart. It drives in, revs, and bursts into 46 pieces; the 18 kinds of parts the shop sells fly out of the place where they belong. Tap one to see its sizes.

**Try it:** https://arihant-parts.vercel.app (the sign-in page has a demo shop you can enter as a customer or as the owner)

## What it does

- **The exploding car.** Point at a part and a line shows where it sits; the piece it belongs to lights up. One button puts the car back together.
- **369 parts** in five families, with search by number, size or name (Ctrl K anywhere).
- **Find your size.** A caliper you drag onto a hose, or type what you measured. Paste a list from WhatsApp and it becomes a cart.
- **Cart, wish list, checkout, orders** with GST bills, and a road that shows how far the order is. The lists follow the account to every device.
- **The owner's side.** Sales, orders to pack, stock that runs low, questions from customers. Every number comes from the database.
- **Sizes on a ruler.** 130 sizes of one clamp are a strip you pull past a mark, not 130 rows. Or fill in how many you want of each size on one board.
- **Signing in puts the car back together.** Every field you get right brings the 46 pieces closer; a wrong password shakes them loose.
- Made for a phone first, with the main places under the thumb. Light and dark, keyboard and reduced motion.

## How it is built

| Part | What it is |
| --- | --- |
| `src/` | React 19, Vite, GSAP |
| `src/lib/catalog.js` | The catalogue, search, sizing and bills. The server uses the same file |
| `server/` | Express 5, PostgreSQL |
| `api/` | The same Express app as one Vercel function |
| `tools/car/` | Blender scripts that model the car and the parts, and render every piece |

### How the car comes apart

There is no 3D on the page. `tools/car/car.py` builds the car from numbers in Blender: body panels lofted through cross-sections, an engine, a turbo, wheels, seats. `render_car.py` renders each of the 46 pieces by itself from the same camera, and writes down where every piece would go if it flew 80 cm to the left or one metre up. GSAP then only has to move pictures, so it stays smooth on a phone. All pictures together are 1.8 MB.

```bash
blender -b -P tools/car/render_car.py -- layers out/layers 2200 120
blender -b -P tools/car/render_parts.py -- out/parts 900 120
python tools/car/pack.py out/layers out/parts
```

### Orders that can't go wrong

- The browser sends part ids and amounts. **Prices come from the server's own catalogue.**
- Taking stock and saving the order happen in one transaction. `UPDATE … SET qty = qty - 3 WHERE qty >= 3` either works or the whole order is rolled back. A test lets thirty people buy the last ten.
- Cancelling puts the parts back on the shelf, once.
- Money is counted in paise, as whole numbers.

## Run it

```bash
npm install
npm run api     # without DATABASE_URL it runs Postgres in memory
npm run dev
npm test        # 15 tests: the catalogue, and the whole API
```

`npm run owner -- someone@example.com` gives an account the owner's side of the main shop.

Designed and built by [Kahan Sanghani](https://kahan-sanghani.me).
