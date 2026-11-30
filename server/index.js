import http from 'http';
import { Server } from 'socket.io';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');
const PORT = Number(process.env.PORT || 3000);
const JWT_SECRET = process.env.JWT_SECRET || 'game-tracker-secret-key-2026';
const RAWG_API_KEY = process.env.RAWG_API_KEY || '';

let cachedTopGames = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 година
const appDetailsCache = new Map();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = stored.split(':');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

function slugify(text) {
  return String(text || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9а-яіїєґ]+/gi, '-')
    .replace(/^-+|-+$/g, '');
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function inferGenreFromAppId(appid) {
  const n = Number(appid);
  const map = {
    730: 'Shooter / FPS',
    570: 'MOBA / Strategy',
    578080: 'Shooter / Survival',
    1245620: 'Action RPG',
    1086940: 'CRPG / RPG',
    1091500: 'Action RPG',
    292030: 'Action RPG',
    271590: 'Open World Action',
    1174180: 'Open World Action',
    105600: 'Sandbox / Adventure',
    413150: 'Simulation / RPG',
    367520: 'Metroidvania / Indie',
    1145360: 'Roguelike / Action',
    814380: 'Action / Souls-like',
    374320: 'Action RPG',
    1593500: 'Action Adventure',
    1643320: 'Shooter / Survival',
    2161700: 'JRPG',
    753640: 'Adventure',
    2358720: 'Action RPG',
    1716740: 'Sci-Fi RPG',
    252490: 'Survival',
    892970: 'Survival / Co-op',
    548430: 'Co-op Shooter',
    4000: 'Sandbox',
    620: 'Puzzle / Adventure',
  };
  if (map[n]) return map[n];
  const pool = ['Action RPG', 'Adventure', 'Shooter / FPS', 'Strategy', 'Indie', 'Open World'];
  return pool[n % pool.length];
}

function createInitialDb() {
  return {
    users: [
      {
        id: 1,
        name: 'Скопін Денис',
        email: 'denys.skopin@example.com',
        bio: 'Інді-розробник на Unreal Engine 5, поціновувач темного фентезі, RPG та наукової фантастики.',
        passwordHash: hashPassword('password123'),
        role: 'ADMIN',
        createdAt: '2026-01-15T10:00:00.000Z',
      },
      {
        id: 2,
        name: 'Олена Ковальчук',
        email: 'olena.k@example.com',
        bio: 'Проходжу сюжетні RPG та пригодницькі ігри на Steam Deck. Обожнюю відкриті світи та глибокий лор.',
        passwordHash: hashPassword('password123'),
        role: 'USER',
        createdAt: '2026-02-10T14:20:00.000Z',
      },
      {
        id: 3,
        name: 'Максим Бондаренко',
        email: 'maksym.b@example.com',
        bio: 'Фанат шутерів, тактичних стратегій та кооперативних виживань. Збираю колекцію платинових досягнень.',
        passwordHash: hashPassword('password123'),
        role: 'USER',
        createdAt: '2026-03-04T09:15:00.000Z',
      },
    ],
    customGames: [
      {
        id: 1,
        title: 'Blood of Dawn',
        slug: 'blood-of-dawn',
        description:
          'СОНЦЕ ЗГАСЛО. ПАНУЄ ТЕМРЯВА. Ласкаво просимо до Драурена — королівства, де сонце більше не сходить через прокляття дракона Нірракса.',
        releaseDate: '2026-01-20',
        developer: 'FairInteractive',
        coverUrl: '/blood-of-dawn.jpg',
        rating: 10.0,
        mainStoryHours: 28,
        completionistHours: 55,
        platforms: ['PC (Unreal Engine 5)'],
        genreName: 'Action RPG',
      },
    ],
    gameOverrides: {},
    deletedGameIds: [],
    logs: [
      {
        id: 101,
        userId: 1,
        gameId: 1,
        status: 'COMPLETED',
        rating: 10,
        hoursPlayed: 42,
        platform: 'PC (RTX 4070)',
        notes: 'Переміг дракона Нірракса та відкрив таємницю Минулого Обраного.',
        updatedAt: '2026-11-25T18:30:00.000Z',
      },
      {
        id: 102,
        userId: 2,
        gameId: 101245620,
        status: 'PLAYING',
        rating: 9.8,
        hoursPlayed: 68,
        platform: 'Steam Deck OLED',
        notes: 'Неймовірний відкритий світ Міжзем’я та епічні боси.',
        updatedAt: '2026-11-27T16:10:00.000Z',
      },
    ],
    favorites: [
      { userId: 1, gameId: 1 },
      { userId: 2, gameId: 101245620 },
      { userId: 3, gameId: 100292030 },
    ],
  };
}

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  if (!Array.isArray(parsed.customGames)) parsed.customGames = [];
  if (!parsed.gameOverrides || typeof parsed.gameOverrides !== 'object') parsed.gameOverrides = {};
  if (!Array.isArray(parsed.deletedGameIds)) parsed.deletedGameIds = [];
  if (!Array.isArray(parsed.favorites)) parsed.favorites = [];
  return parsed;
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

// Завантаження ТОП ігор зі SteamSpy (без ключа) або RAWG API (якщо вказано RAWG_API_KEY)
async function fetchExternalCatalog() {
  if (cachedTopGames && Date.now() - cacheTimestamp < CACHE_TTL_MS) {
    return cachedTopGames;
  }

  // Варіант 1: якщо в .env заданий RAWG_API_KEY — використовуємо RAWG (850 000+ ігор)
  if (RAWG_API_KEY) {
    try {
      const [p1, p2] = await Promise.all([
        fetch(`https://api.rawg.io/api/games?key=${RAWG_API_KEY}&page=1&page_size=40&ordering=-rating`).then((r) => r.json()),
        fetch(`https://api.rawg.io/api/games?key=${RAWG_API_KEY}&page=2&page_size=40&ordering=-rating`).then((r) => r.json()),
      ]);
      const items = [...(p1.results ?? []), ...(p2.results ?? [])];
      if (items.length > 0) {
        cachedTopGames = items.map((g) => ({
          id: 200000000 + Number(g.id),
          rawgId: Number(g.id),
          title: g.name,
          slug: g.slug || slugify(g.name),
          description: `Рейтинг Metacritic: ${g.metacritic ?? 'N/A'}. Популярна гра у жанрі ${g.genres?.[0]?.name ?? 'Action'}.`,
          releaseDate: g.released || '2023-01-01',
          developer: g.genres?.[0]?.name ?? 'AAA Studio',
          coverUrl: g.background_image || '/blood-of-dawn.jpg',
          rating: Number(((g.rating || 4.2) * 2).toFixed(1)),
          mainStoryHours: Math.max(10, Number(g.playtime || 25)),
          completionistHours: Math.max(20, Number(g.playtime || 25) * 2),
          platforms: (g.platforms ?? []).slice(0, 3).map((p) => p.platform?.name).filter(Boolean),
          genreName: g.genres?.[0]?.name || 'Action',
        }));
        cacheTimestamp = Date.now();
        return cachedTopGames;
      }
    } catch (err) {
      console.error('RAWG API fallback to SteamSpy:', err.message);
    }
  }

  // Варіант 2 (за замовчуванням, без ключа): SteamSpy (3000+ ігор: page=0, page=1, page=2)
  try {
    const pages = [0, 1, 2];
    const combinedMap = new Map();

    for (const p of pages) {
      const res = await fetch(`https://steamspy.com/api.php?request=all&page=${p}`);
      if (res.ok) {
        const data = await res.json();
        for (const entry of Object.values(data ?? {})) {
          if (entry && entry.appid && !combinedMap.has(Number(entry.appid))) {
            combinedMap.set(Number(entry.appid), entry);
          }
        }
      }
      if (p < pages.length - 1) {
        await new Promise((r) => setTimeout(r, 1100));
      }
    }

    const mapped = Array.from(combinedMap.values()).map((item) => {
      const appid = Number(item.appid);
      const pos = Number(item.positive || 100);
      const neg = Number(item.negative || 10);
      const ratio = pos / Math.max(1, pos + neg);
      const rating = Number((Math.min(9.9, Math.max(6.5, ratio * 10))).toFixed(1));
      const avgHours = Math.max(8, Math.round(Number(item.average_forever || 1200) / 60));
      const genreName = inferGenreFromAppId(appid);

      return {
        id: 100000000 + appid,
        steamAppId: appid,
        title: String(item.name),
        slug: slugify(item.name),
        description: `Популярна гра у Steam від студії ${item.developer || 'Steam Developer'}. Позитивних відгуків гравців: ${Math.round(ratio * 100)}%.`,
        releaseDate: '2022-01-01',
        developer: String(item.developer || item.publisher || 'Steam Studio'),
        coverUrl: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`,
        rating,
        mainStoryHours: Math.min(120, avgHours),
        completionistHours: Math.min(250, avgHours * 2),
        platforms: ['PC (Steam)'],
        genreName,
      };
    });

    if (mapped.length > 0) {
      cachedTopGames = mapped;
      cacheTimestamp = Date.now();
      return cachedTopGames;
    }
  } catch (err) {
    console.error('SteamSpy API error:', err.message);
  }

  return cachedTopGames ?? [];
}

// Живий пошук по всій базі Steam Store (100 000+ ігор) для будь-якого запиту користувача
async function searchSteamStore(query) {
  if (!query || query.length < 2) return [];
  try {
    const url = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(query)}&l=english&cc=US`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const json = await res.json();
    const items = Array.isArray(json.items) ? json.items : [];
    return items.slice(0, 24).map((item) => {
      const appid = Number(item.id);
      const score = item.metascore ? Number(item.metascore) / 10 : Number((8.0 + (appid % 18) / 10).toFixed(1));
      return {
        id: 100000000 + appid,
        steamAppId: appid,
        title: String(item.name),
        slug: slugify(item.name),
        description: `Гра з каталогу Steam Store (${item.name}). Натисніть «Детальніше», щоб завантажити повний опис та характеристики.`,
        releaseDate: '2023-01-01',
        developer: 'Steam Store',
        coverUrl: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`,
        rating: Math.min(9.9, Math.max(6.5, score)),
        mainStoryHours: 20 + (appid % 40),
        completionistHours: 45 + (appid % 60),
        platforms: ['PC (Steam)'],
        genreName: inferGenreFromAppId(appid),
      };
    });
  } catch {
    return [];
  }
}

// Підвантаження повного опису, жанрів та студії зі Steam Store при відкритті картки гри
async function enrichSteamGameDetails(game) {
  if (!game?.steamAppId) return game;
  if (appDetailsCache.has(game.steamAppId)) {
    return { ...game, ...appDetailsCache.get(game.steamAppId) };
  }
  try {
    const url = `https://store.steampowered.com/api/appdetails?appids=${game.steamAppId}&l=ukrainian`;
    const res = await fetch(url);
    const json = await res.json();
    const entry = json?.[String(game.steamAppId)];
    if (entry?.success && entry.data) {
      const d = entry.data;
      const details = {
        description: stripHtml(d.short_description || d.about_the_game) || game.description,
        developer: Array.isArray(d.developers) && d.developers.length ? d.developers.join(', ') : game.developer,
        coverUrl: d.header_image || game.coverUrl,
        genreName: d.genres?.[0]?.description || game.genreName,
        rating: d.metacritic?.score ? Number((d.metacritic.score / 10).toFixed(1)) : game.rating,
        platforms: [
          d.platforms?.windows ? 'Windows' : null,
          d.platforms?.mac ? 'macOS' : null,
          d.platforms?.linux ? 'Linux' : null,
        ].filter(Boolean),
      };
      appDetailsCache.set(game.steamAppId, details);
      return { ...game, ...details };
    }
  } catch {
    // повертаємо базові дані, якщо Steam тимчасово обмежив запит
  }
  return game;
}

async function getCatalogWithGenres(db, extraGames = []) {
  const external = await fetchExternalCatalog();
  const deletedSet = new Set(db.deletedGameIds.map(Number));

  const seenIds = new Set();
  const mergedRaw = [];

  for (const g of [...db.customGames, ...extraGames, ...external]) {
    const numId = Number(g.id);
    if (deletedSet.has(numId) || seenIds.has(numId)) continue;
    seenIds.add(numId);
    const override = db.gameOverrides[String(numId)];
    mergedRaw.push(override ? { ...g, ...override } : g);
  }

  const genreMap = new Map();
  let nextGenreId = 1;

  for (const g of mergedRaw) {
    const name = String(g.genreName || g.genre?.name || 'Action').trim();
    const key = name.toLowerCase();
    if (!genreMap.has(key)) {
      genreMap.set(key, { id: nextGenreId++, name, slug: slugify(name) });
    }
  }

  const genres = Array.from(genreMap.values());
  const games = mergedRaw.map((g) => {
    const name = String(g.genreName || g.genre?.name || 'Action').trim();
    const genre = genreMap.get(name.toLowerCase()) ?? genres[0];
    return {
      ...g,
      genreId: genre.id,
      genre,
    };
  });

  return { games, genres };
}

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  },
});

const onlineUsers = new Map();

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Unauthorized'));
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
    socket.userId = payload.sub || payload.id;
    next();
  } catch {
    next();
  }
});

io.on('connection', (socket) => {
  if (socket.userId) {
    socket.join('user:' + socket.userId);
    onlineUsers.set(socket.userId, (onlineUsers.get(socket.userId) || 0) + 1);
    io.emit('users:online', Array.from(onlineUsers.keys()));
    socket.emit('notification', {
      type: 'success',
      title: 'Гільдійський вісник',
      message: 'Зв’язок із Таверною встановлено у реальному часі!',
    });
  }

  socket.on('disconnect', () => {
    if (socket.userId) {
      const left = (onlineUsers.get(socket.userId) || 1) - 1;
      if (left <= 0) onlineUsers.delete(socket.userId);
      else onlineUsers.set(socket.userId, left);
      io.emit('users:online', Array.from(onlineUsers.keys()));
    }
  });
});

app.use((req, res, next) => {
  res.on('finish', () => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && res.statusCode < 400) {
      if (req.path.startsWith('/api/logs')) {
        io.emit('logs:changed');
        io.emit('notification', {
          type: 'info',
          title: 'Журнал квестів',
          message: 'Оновлено запис у літописі проходжень',
        });
      }
      if (req.path.startsWith('/api/games')) {
        io.emit('games:changed');
        io.emit('notification', {
          type: 'warning',
          title: 'Дошка оголошень',
          message: 'Магістр оновив реєстр сувоїв',
        });
      }
    }
  });
  next();
});
app.use(cors());
app.use(express.json());

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Необхідна авторизація' });
  }
  try {
    req.user = jwt.verify(header.slice(7), JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Недійсний або прострочений токен' });
  }
}

function adminMiddleware(req, res, next) {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Доступ дозволено лише адміністратору' });
  }
  next();
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({ error: 'Перевірте коректність заповнення полів' });
  }
  const db = readDb();
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'Користувач із таким email вже існує' });
  }
  const user = {
    id: Date.now(),
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    bio: '',
    passwordHash: hashPassword(String(password)),
    role: 'USER',
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDb(db);
  res.status(201).json({
    message: 'Реєстрація успішна',
    user: { id: user.id, name: user.name, email: user.email, role: user.role, bio: user.bio },
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === String(email ?? '').toLowerCase());
  if (!user || !verifyPassword(String(password ?? ''), user.passwordHash)) {
    return res.status(401).json({ error: 'Невірний email або пароль' });
  }
  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    bio: user.bio ?? '',
  };
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
  const refreshToken = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '30d' });
  res.json({
    message: 'Успішний вхід',
    user: payload,
    tokens: { accessToken, refreshToken },
  });
});

app.patch('/api/auth/profile', authMiddleware, (req, res) => {
  const { name, bio } = req.body ?? {};
  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ error: "Ім'я має містити мінімум 2 символи" });
  }
  const db = readDb();
  const user = db.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'Користувача не знайдено' });
  user.name = String(name).trim();
  if (bio !== undefined) user.bio = String(bio).trim();
  writeDb(db);
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    bio: user.bio ?? '',
  });
});

app.patch('/api/auth/password', authMiddleware, (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (!newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'Новий пароль має містити щонайменше 8 символів' });
  }
  const db = readDb();
  const user = db.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'Користувача не знайдено' });
  if (!verifyPassword(String(currentPassword ?? ''), user.passwordHash)) {
    return res.status(400).json({ error: 'Поточний пароль вказано невірно' });
  }
  user.passwordHash = hashPassword(String(newPassword));
  writeDb(db);
  res.json({ message: 'Пароль успішно змінено' });
});

app.get('/api/users', (req, res) => {
  const db = readDb();
  const search = String(req.query.search || '').toLowerCase().trim();

  let list = db.users.map((u) => {
    const userLogs = db.logs.filter((l) => l.userId === u.id);
    const favCount = db.favorites.filter((f) => f.userId === u.id).length;
    return {
      id: u.id,
      name: u.name,
      role: u.role,
      bio: u.bio ?? '',
      createdAt: u.createdAt,
      stats: {
        favoritesCount: favCount,
        completedCount: userLogs.filter((l) => l.status === 'COMPLETED').length,
        totalHours: userLogs.reduce((acc, l) => acc + Number(l.hoursPlayed || 0), 0),
      },
    };
  });

  if (search) {
    list = list.filter(
      (u) => u.name.toLowerCase().includes(search) || u.bio.toLowerCase().includes(search)
    );
  }

  res.json(list);
});

app.get('/api/users/:id', async (req, res) => {
  const db = readDb();
  const userId = Number(req.params.id);
  const user = db.users.find((u) => u.id === userId);
  if (!user) return res.status(404).json({ error: 'Профіль гравця не знайдено' });

  const { games } = await getCatalogWithGenres(db);
  const favIds = db.favorites.filter((f) => f.userId === userId).map((f) => f.gameId);
  const favoriteGames = [];
  for (const fid of favIds) {
    let found = games.find((g) => g.id === fid);
    if (!found && fid > 100000000 && fid < 200000000) {
      found = await enrichSteamGameDetails({
        id: fid,
        steamAppId: fid - 100000000,
        title: `Steam Game #${fid - 100000000}`,
        slug: `steam-${fid - 100000000}`,
        description: '',
        releaseDate: '2023-01-01',
        developer: 'Steam',
        coverUrl: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${fid - 100000000}/header.jpg`,
        rating: 8.8,
        mainStoryHours: 25,
        genreId: 1,
        genre: { id: 1, name: 'Action RPG', slug: 'action-rpg' },
      });
    }
    if (found) favoriteGames.push(found);
  }

  const userLogs = db.logs
    .filter((l) => l.userId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((l) => ({
      ...l,
      game: games.find((g) => g.id === l.gameId),
    }));

  res.json({
    id: user.id,
    name: user.name,
    role: user.role,
    bio: user.bio ?? '',
    createdAt: user.createdAt,
    stats: {
      playing: userLogs.filter((l) => l.status === 'PLAYING').length,
      completed: userLogs.filter((l) => l.status === 'COMPLETED').length,
      totalHours: userLogs.reduce((acc, l) => acc + Number(l.hoursPlayed || 0), 0),
    },
    favoriteGames,
    recentLogs: userLogs.slice(0, 6),
  });
});

app.get('/api/genres', async (_req, res) => {
  const db = readDb();
  const { genres } = await getCatalogWithGenres(db);
  res.json(genres);
});

app.get('/api/games', async (req, res) => {
  const db = readDb();
  const search = String(req.query.search || '').trim();
  const liveSteamMatches = search.length >= 2 ? await searchSteamStore(search) : [];
  const { games } = await getCatalogWithGenres(db, liveSteamMatches);

  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.max(1, Number(req.query.limit || 12));
  const genreId = req.query.genreId ? Number(req.query.genreId) : undefined;
  const sortBy = String(req.query.sortBy || 'rating');
  const dir = req.query.order === 'asc' ? 1 : -1;

  let list = games;

  if (genreId) list = list.filter((g) => g.genreId === genreId);
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.developer.toLowerCase().includes(q) ||
        g.genre.name.toLowerCase().includes(q)
    );
  }

  if (req.query.sortBy) {
    list = [...list].sort((a, b) =>
      sortBy === 'title' || sortBy === 'releaseDate'
        ? String(a[sortBy] ?? '').localeCompare(String(b[sortBy] ?? '')) * dir
        : (Number(a[sortBy] ?? 0) - Number(b[sortBy] ?? 0)) * dir
    );
  }

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.json({
    data: list.slice((page - 1) * limit, page * limit),
    pagination: { page, limit, total, totalPages, hasMore: page < totalPages },
  });
});

app.get('/api/games/:id', async (req, res) => {
  const db = readDb();
  const id = Number(req.params.id);
  const { games, genres } = await getCatalogWithGenres(db);
  let game = games.find((g) => g.id === id);

  if (!game && id > 100000000 && id < 200000000) {
    const appid = id - 100000000;
    game = {
      id,
      steamAppId: appid,
      title: `Steam Game #${appid}`,
      slug: `steam-${appid}`,
      description: '',
      releaseDate: '2023-01-01',
      developer: 'Steam Studio',
      coverUrl: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`,
      rating: 8.7,
      mainStoryHours: 25,
      platforms: ['PC (Steam)'],
      genreId: genres[0]?.id ?? 1,
      genre: genres[0] ?? { id: 1, name: 'Action RPG', slug: 'action-rpg' },
    };
  }

  if (!game) return res.status(404).json({ error: 'Гру не знайдено' });

  const enriched = await enrichSteamGameDetails(game);
  res.json(enriched);
});

app.get('/api/games/:id/logs', (req, res) => {
  const db = readDb();
  const gameId = Number(req.params.id);
  const logs = db.logs
    .filter((l) => Number(l.gameId) === gameId)
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
    .map((l) => {
      const author = db.users.find((u) => Number(u.id) === Number(l.userId));
      return {
        ...l,
        user: author
          ? { id: author.id, name: author.name, role: author.role }
          : { id: l.userId, name: `Мандрівник #${l.userId}` },
      };
    });
  res.json(logs);
});

app.post('/api/games', authMiddleware, adminMiddleware, async (req, res) => {
  const db = readDb();
  const { genres } = await getCatalogWithGenres(db);
  const body = req.body ?? {};
  const matchedGenre = genres.find((gn) => gn.id === Number(body.genreId));

  const created = {
    id: Date.now(),
    title: body.title,
    slug: slugify(body.title),
    description: body.description,
    releaseDate: body.releaseDate,
    developer: body.developer,
    coverUrl: body.coverUrl || '/blood-of-dawn.jpg',
    rating: Number(body.rating ?? 8.5),
    mainStoryHours: Number(body.mainStoryHours ?? 15),
    completionistHours: body.completionistHours ? Number(body.completionistHours) : undefined,
    platforms: body.platforms ?? ['PC'],
    genreName: matchedGenre?.name ?? 'Action RPG',
  };

  db.customGames.unshift(created);
  writeDb(db);
  res.status(201).json({
    ...created,
    genreId: matchedGenre?.id ?? 1,
    genre: matchedGenre ?? { id: 1, name: created.genreName, slug: slugify(created.genreName) },
  });
});

app.put('/api/games/:id', authMiddleware, adminMiddleware, async (req, res) => {
  const db = readDb();
  const { games, genres } = await getCatalogWithGenres(db);
  const id = Number(req.params.id);
  const existing = games.find((g) => g.id === id);
  if (!existing) return res.status(404).json({ error: 'Гру не знайдено' });

  const body = req.body ?? {};
  const matchedGenre = genres.find((gn) => gn.id === Number(body.genreId));
  const patch = {
    title: body.title ?? existing.title,
    developer: body.developer ?? existing.developer,
    description: body.description ?? existing.description,
    releaseDate: body.releaseDate ?? existing.releaseDate,
    coverUrl: body.coverUrl || existing.coverUrl,
    rating: Number(body.rating ?? existing.rating),
    mainStoryHours: Number(body.mainStoryHours ?? existing.mainStoryHours),
    completionistHours: body.completionistHours ? Number(body.completionistHours) : existing.completionistHours,
    genreName: matchedGenre?.name ?? existing.genreName,
  };

  const customIdx = db.customGames.findIndex((g) => g.id === id);
  if (customIdx >= 0) {
    db.customGames[customIdx] = { ...db.customGames[customIdx], ...patch };
  } else {
    db.gameOverrides[String(id)] = patch;
  }
  writeDb(db);

  res.json({
    ...existing,
    ...patch,
    genreId: matchedGenre?.id ?? existing.genreId,
    genre: matchedGenre ?? existing.genre,
  });
});

app.delete('/api/games/:id', authMiddleware, adminMiddleware, (req, res) => {
  const db = readDb();
  const id = Number(req.params.id);
  const customIdx = db.customGames.findIndex((g) => g.id === id);
  if (customIdx >= 0) {
    db.customGames.splice(customIdx, 1);
  } else if (!db.deletedGameIds.includes(id)) {
    db.deletedGameIds.push(id);
  }
  db.favorites = db.favorites.filter((f) => f.gameId !== id);
  writeDb(db);
  res.status(204).end();
});

app.get('/api/favorites', authMiddleware, async (req, res) => {
  const db = readDb();
  const { games } = await getCatalogWithGenres(db);
  const favoriteIds = db.favorites
    .filter((f) => f.userId === req.user.id)
    .map((f) => f.gameId);

  const favGames = [];
  for (const fid of favoriteIds) {
    let found = games.find((g) => g.id === fid);
    if (!found && fid > 100000000 && fid < 200000000) {
      found = await enrichSteamGameDetails({
        id: fid,
        steamAppId: fid - 100000000,
        title: `Steam Game #${fid - 100000000}`,
        slug: `steam-${fid - 100000000}`,
        description: '',
        releaseDate: '2023-01-01',
        developer: 'Steam',
        coverUrl: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${fid - 100000000}/header.jpg`,
        rating: 8.8,
        mainStoryHours: 25,
        genreId: 1,
        genre: { id: 1, name: 'Action RPG', slug: 'action-rpg' },
      });
    }
    if (found) favGames.push(found);
  }

  res.json({ favoriteIds, games: favGames });
});

app.post('/api/favorites/:gameId', authMiddleware, (req, res) => {
  const db = readDb();
  const gameId = Number(req.params.gameId);
  const existsIdx = db.favorites.findIndex(
    (f) => f.userId === req.user.id && f.gameId === gameId
  );
  let isFavorite = false;
  if (existsIdx >= 0) {
    db.favorites.splice(existsIdx, 1);
  } else {
    db.favorites.push({ userId: req.user.id, gameId });
    isFavorite = true;
  }
  writeDb(db);
  const favoriteIds = db.favorites
    .filter((f) => f.userId === req.user.id)
    .map((f) => f.gameId);
  res.json({ isFavorite, favoriteIds });
});

app.get('/api/logs', authMiddleware, async (req, res) => {
  const db = readDb();
  const { games } = await getCatalogWithGenres(db);

  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.max(1, Number(req.query.limit || 6));
  const search = String(req.query.search || '').toLowerCase();
  const status = req.query.status ? String(req.query.status) : undefined;
  const sortBy = String(req.query.sortBy || 'updatedAt');
  const dir = req.query.order === 'asc' ? 1 : -1;

  let list = db.logs
    .filter((l) => l.userId === req.user.id)
    .map((l) => ({
      ...l,
      game: games.find((g) => g.id === l.gameId),
    }));

  if (status) list = list.filter((l) => l.status === status);
  if (search) {
    list = list.filter(
      (l) =>
        (l.game?.title ?? '').toLowerCase().includes(search) ||
        l.platform.toLowerCase().includes(search)
    );
  }

  list.sort((a, b) =>
    sortBy === 'updatedAt'
      ? a.updatedAt.localeCompare(b.updatedAt) * dir
      : (Number(a[sortBy] ?? 0) - Number(b[sortBy] ?? 0)) * dir
  );

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.json({
    data: list.slice((page - 1) * limit, page * limit),
    pagination: { page, limit, total, totalPages, hasMore: page < totalPages },
  });
});

app.get('/api/logs/:id', authMiddleware, async (req, res) => {
  const db = readDb();
  const { games } = await getCatalogWithGenres(db);
  const log = db.logs.find((l) => l.id === Number(req.params.id) && l.userId === req.user.id);
  if (!log) return res.status(404).json({ error: 'Запис не знайдено' });
  const game = games.find((g) => g.id === log.gameId);
  res.json({ ...log, game });
});

app.post('/api/logs', authMiddleware, (req, res) => {
  const db = readDb();
  const body = req.body ?? {};
  const created = {
    id: Date.now(),
    userId: req.user.id,
    gameId: Number(body.gameId),
    status: body.status || 'PLAYING',
    rating: body.rating !== undefined && body.rating !== '' ? Number(body.rating) : null,
    hoursPlayed: Number(body.hoursPlayed ?? 0),
    platform: body.platform || 'PC',
    notes: body.notes || null,
    updatedAt: new Date().toISOString(),
  };
  db.logs.unshift(created);
  writeDb(db);
  res.status(201).json(created);
});

app.put('/api/logs/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const idx = db.logs.findIndex(
    (l) => l.id === Number(req.params.id) && l.userId === req.user.id
  );
  if (idx === -1) return res.status(404).json({ error: 'Запис не знайдено' });
  const body = req.body ?? {};
  db.logs[idx] = {
    ...db.logs[idx],
    ...body,
    gameId: Number(body.gameId ?? db.logs[idx].gameId),
    hoursPlayed: Number(body.hoursPlayed ?? db.logs[idx].hoursPlayed),
    rating: body.rating !== undefined && body.rating !== '' ? Number(body.rating) : null,
    updatedAt: new Date().toISOString(),
  };
  writeDb(db);
  res.json(db.logs[idx]);
});

app.delete('/api/logs/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const id = Number(req.params.id);
  db.logs = db.logs.filter((l) => !(l.id === id && l.userId === req.user.id));
  writeDb(db);
  res.status(204).end();
});

httpServer.listen(PORT, () => {
  console.log(`GameTracker REST API (SteamSpy + Steam Store) запущено на http://localhost:${PORT}/api`);
});