import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import metascraper from "metascraper";
import metascraperImage from "metascraper-image";
import metascraperUrl from "metascraper-url";
import got from "got";

const scraper = metascraper([metascraperImage(), metascraperUrl()]);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

const dataFile = path.join(__dirname, "items.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static("public"));

// Получение списка
app.get("/items", async (req, res) => {
  const data = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile)) : [];
  res.json(data);
});

// Сохранение списка
app.post("/items", (req, res) => {
  fs.writeFileSync(dataFile, JSON.stringify(req.body, null, 2));
  res.json({ success: true });
});

// Парсинг og:image
app.get("/preview", async (req, res) => {
  try {
    const targetUrl = req.query.url;
    if (!targetUrl) return res.json({ image: null });

    const { body: html, url } = await got(targetUrl);
    const metadata = await scraper({ html, url });

    res.json({ image: metadata.image || null });
  } catch (e) {
    console.error("Ошибка парсинга:", e.message);
    res.json({ image: null });
  }
});

app.listen(PORT, () => console.log(`✅ Сервер запущен: http://localhost:${PORT}`));
