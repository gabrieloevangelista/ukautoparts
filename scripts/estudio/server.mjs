// Estúdio local: renderiza as peças em three.js e grava public/pecas/<id>.webp
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, normalize } from "node:path";
import sharp from "sharp";

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "..", "..");
const tipos = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript" };

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (req.method === "POST" && /^\/salvar\/[a-z-]+$/.test(url.pathname)) {
      const partes = [];
      for await (const p of req) partes.push(p);
      const png = Buffer.from(Buffer.concat(partes).toString().split(",")[1], "base64");
      const destino = join(raiz, "public", "pecas");
      await mkdir(destino, { recursive: true });
      await writeFile(
        join(destino, `${url.pathname.split("/").pop()}.webp`),
        await sharp(png).resize(900, 900).webp({ quality: 88, alphaQuality: 95 }).toBuffer(),
      );
      res.end("ok");
      return;
    }
    const base = url.pathname.startsWith("/three/") ? join(raiz, "node_modules") : aqui;
    const caminho = normalize(join(base, url.pathname === "/" ? "index.html" : url.pathname));
    if (!caminho.startsWith(base)) throw new Error("caminho inválido");
    const corpo = await readFile(caminho);
    res.setHeader("content-type", tipos[caminho.slice(caminho.lastIndexOf("."))] ?? "application/octet-stream");
    res.setHeader("cache-control", "no-store");
    res.end(corpo);
  } catch {
    res.statusCode = 404;
    res.end("não encontrado");
  }
}).listen(3211, "127.0.0.1", () => console.log("Estúdio em http://localhost:3211"));
