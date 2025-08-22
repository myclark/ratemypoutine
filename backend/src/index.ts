import express, { Request, Response } from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';

const app = express();
const port = process.env.PORT || 5175;

app.use(cors());
app.use(express.json());

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
	fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

const dbFile = path.join(__dirname, '..', 'data.db');
const db = new Database(dbFile);

db.exec(`
CREATE TABLE IF NOT EXISTS poutines (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	title TEXT NOT NULL,
	description TEXT,
	restaurant TEXT,
	imagePath TEXT,
	createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS ratings (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	poutineId INTEGER NOT NULL,
	stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 5),
	comment TEXT,
	createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY(poutineId) REFERENCES poutines(id) ON DELETE CASCADE
);
`);

const storage = multer.diskStorage({
	destination: (_req, _file, cb) => cb(null, uploadsDir),
	filename: (_req, file, cb) => {
		const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
		cb(null, unique + path.extname(file.originalname));
	}
});
const upload = multer({ storage });

app.get('/api/poutines', (_req: Request, res: Response) => {
	const poutines = db.prepare(`
		SELECT p.*, COALESCE(avg_r.avgStars, 0) as avgStars, COALESCE(avg_r.count, 0) as ratingCount
		FROM poutines p
		LEFT JOIN (
			SELECT poutineId, AVG(stars) as avgStars, COUNT(*) as count
			FROM ratings
			GROUP BY poutineId
		) avg_r ON p.id = avg_r.poutineId
		ORDER BY p.createdAt DESC
	`).all();
	res.json(poutines);
});

app.get('/api/poutines/:id', (req: Request, res: Response) => {
	const id = Number(req.params.id);
	const poutine = db.prepare('SELECT * FROM poutines WHERE id=?').get(id);
	if (!poutine) return res.status(404).json({ error: 'Not found' });
	const ratings = db.prepare('SELECT * FROM ratings WHERE poutineId=? ORDER BY createdAt DESC').all(id);
	res.json({ ...poutine, ratings });
});

app.post('/api/poutines', upload.single('image'), (req: Request, res: Response) => {
	const { title, description, restaurant } = req.body as Record<string, string>;
	const imagePath = (req as any).file ? `/uploads/${(req as any).file.filename}` : null;
	if (!title) return res.status(400).json({ error: 'title required' });
	const result = db.prepare('INSERT INTO poutines (title, description, restaurant, imagePath) VALUES (@title, @description, @restaurant, @imagePath)')
		.run({ title, description, restaurant, imagePath });
	const poutine = db.prepare('SELECT * FROM poutines WHERE id=?').get(result.lastInsertRowid as number);
	res.status(201).json(poutine);
});

app.post('/api/poutines/:id/ratings', (req: Request, res: Response) => {
	const id = Number(req.params.id);
	const { stars, comment } = req.body as { stars: number; comment?: string };
	if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
		return res.status(400).json({ error: 'stars must be 1..5' });
	}
	const exists = db.prepare('SELECT 1 FROM poutines WHERE id=?').get(id);
	if (!exists) return res.status(404).json({ error: 'Poutine not found' });
	db.prepare('INSERT INTO ratings (poutineId, stars, comment) VALUES (?, ?, ?)').run(id, stars, comment ?? null);
	const entry = db.prepare('SELECT * FROM ratings WHERE id = last_insert_rowid()').get();
	res.status(201).json(entry);
});

app.delete('/api/poutines/:id', (req: Request, res: Response) => {
	const id = Number(req.params.id);
	db.prepare('DELETE FROM poutines WHERE id=?').run(id);
	res.status(204).end();
});

app.get('/api/health', (_req: Request, res: Response) => {
	res.json({ status: 'ok' });
});

app.listen(port, () => {
	console.log(`API listening on http://localhost:${port}`);
});