// Builds the kit pictures in public/pecas by arranging the shop's own part renders on one transparent canvas.
// Run with: npm run kits
import sharp from "sharp";

const DIR = "public/pecas";
const SIZE = 900;
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

/** One render, scaled to `size` px and placed with its top-left corner at (left, top). */
async function layer(name, size, left, top, flip = false) {
  let image = sharp(`${DIR}/${name}.webp`).resize(size, size, { fit: "contain", background: CLEAR });
  if (flip) image = image.flop();
  return { input: await image.toBuffer(), left, top };
}

/** Layers are painted in order, so list the ones at the back first. */
async function kit(out, layers) {
  const canvas = sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: CLEAR } });
  await canvas.composite(await Promise.all(layers)).webp({ quality: 90, alphaQuality: 100 }).toFile(`${DIR}/${out}.webp`);
  console.log(`${DIR}/${out}.webp`);
}

await kit("kit-servico", [
  layer("oleo", 560, 20, 30),
  layer("ignicao", 500, 20, 390),
  layer("filtro", 560, 340, 330),
]);

await kit("kit-filtros", [
  layer("filtro", 600, 10, 70, true),
  layer("filtro", 600, 290, 250),
]);

await kit("kit-arrefecimento", [
  layer("termostato", 480, 400, 30),
  layer("bomba", 620, 10, 150),
  layer("pressurizacao", 440, 420, 440),
]);
