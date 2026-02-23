import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import multer from "multer";
import Database from "better-sqlite3";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "memory-saver-secret-key-123";
const UPLOADS_DIR = path.join(__dirname, "uploads");
const DB_PATH = path.join(__dirname, "database.sqlite");

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR);
}

const db = new Database(DB_PATH);

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT,
    original_name TEXT,
    mime_type TEXT,
    size INTEGER,
    path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());
  app.set('trust proxy', 1);

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // --- Auth Routes ---
  app.post("/api/auth/register", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Missing fields" });

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const info = db.prepare("INSERT INTO users (email, password) VALUES (?, ?)").run(email, hashedPassword);
      const token = jwt.sign({ id: info.lastInsertRowid, email }, JWT_SECRET);
      res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" });
      res.json({ message: "User registered", user: { id: info.lastInsertRowid, email } });
    } catch (err: any) {
      if (err.message.includes("UNIQUE constraint failed")) {
        res.status(400).json({ error: "Email already exists" });
      } else {
        res.status(500).json({ error: "Server error" });
      }
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
    res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" });
    res.json({ message: "Logged in", user: { id: user.id, email: user.email } });
  });

  app.post("/api/auth/firebase-sync", async (req, res) => {
    const { email, uid } = req.body;
    if (!email) return res.status(400).json({ error: "Missing email from Firebase" });

    try {
      // Check if user exists in local DB, if not create them
      let user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
      if (!user) {
        try {
          const info = db.prepare("INSERT INTO users (email, password) VALUES (?, ?)").run(email, 'FIREBASE_AUTH_USER');
          user = { id: info.lastInsertRowid, email };
        } catch (insertErr: any) {
          console.error('Database insert error during sync:', insertErr);
          return res.status(500).json({ error: `Database error: ${insertErr.message}` });
        }
      }

      const token = jwt.sign({ id: user.id, email: user.email, firebaseUid: uid }, JWT_SECRET);
      res.cookie("token", token, { 
        httpOnly: true, 
        secure: true, 
        sameSite: "none",
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });
      res.json({ message: "Session synced", user: { id: user.id, email: user.email } });
    } catch (err: any) {
      console.error('General sync error:', err);
      res.status(500).json({ error: `Sync failed: ${err.message}` });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ message: "Logged out" });
  });

  app.get("/api/auth/me", (req, res) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      res.json({ user: decoded });
    } catch (err) {
      res.status(401).json({ error: "Invalid token" });
    }
  });

  // --- File Routes ---
  const storage = multer.diskStorage({
    destination: UPLOADS_DIR,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
    },
  });

  const upload = multer({
    storage,
    limits: { fileSize: 1024 * 1024 * 1024 }, // 1GB
    fileFilter: (req, file, cb) => {
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "image/png",
        "image/jpeg",
        "image/webp",
      ];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error("Invalid file type"));
      }
    },
  });

  app.post("/api/files/upload", authenticate, upload.single("file"), (req: any, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    // Check storage limit (1GB per user)
    const stats: any = db.prepare("SELECT SUM(size) as totalSize FROM files WHERE user_id = ?").get(req.user.id);
    const totalSize = stats.totalSize || 0;
    if (totalSize + req.file.size > 1024 * 1024 * 1024) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: "Storage limit exceeded (1GB)" });
    }

    const info = db.prepare("INSERT INTO files (user_id, name, original_name, mime_type, size, path) VALUES (?, ?, ?, ?, ?, ?)")
      .run(req.user.id, req.file.filename, req.file.originalname, req.file.mimetype, req.file.size, req.file.path);

    res.json({ message: "File uploaded", file: { id: info.lastInsertRowid, name: req.file.originalname } });
  });

  app.get("/api/files", authenticate, (req: any, res) => {
    const files = db.prepare("SELECT id, original_name as name, mime_type, size, created_at FROM files WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
    const stats: any = db.prepare("SELECT SUM(size) as totalSize FROM files WHERE user_id = ?").get(req.user.id);
    res.json({ files, totalSize: stats.totalSize || 0 });
  });

  app.delete("/api/files/:id", authenticate, (req: any, res) => {
    const file: any = db.prepare("SELECT * FROM files WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);
    if (!file) return res.status(404).json({ error: "File not found" });

    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    db.prepare("DELETE FROM files WHERE id = ?").run(req.params.id);
    res.json({ message: "File deleted" });
  });

  app.get("/api/files/download/:id", authenticate, (req: any, res) => {
    const file: any = db.prepare("SELECT * FROM files WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);
    if (!file) return res.status(404).json({ error: "File not found" });
    res.download(file.path, file.original_name);
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MemorySaver server running on http://localhost:${PORT}`);
  });
}

startServer();
