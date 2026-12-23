# Arihant Auto Mobiles

A parts store you can measure with. Drag the caliper onto a hose and the clamp that fits closes around it.

**Try it:** https://arihant-parts.vercel.app

- **Measure.** 218 clamps are sold by diameter, and the diameter sits inside the part number (`TX M05 B06 62 WH` is 62 mm). The bench reads it out, finds the closest size of each kind and its neighbours, and says so when nothing comes close. No caliper? Type the distance around the hose.
- **Tighten.** Hold the gauge and the bolt turns, the band closes and the needle runs into the red.
- **Paste a list.** Write an order like on paper (`25 x HB-M8-25`, `TV M03 B06 79, 2`). Unknown numbers get suggestions and are never guessed.
- **Order.** Quantities, GST counted in paise, print or save as PDF, copy as text, saved lists for jobs that come back.
- **404.** It reaches 404.

React 19, Vite, GSAP and hand-written SVG and CSS. No back end: the order lives in your browser and is not sent anywhere. Prices come from an older list.

```bash
npm install
npm run dev
npm test
```

Made by [Kahan Sanghani](https://kahan-sanghani.me).
