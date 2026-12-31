import express from "express";
import cors from "cors";       
import { randomUUID } from "node:crypto";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import db from "./db.js";



const app = express();

app.use(helmet());

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const path = req.originalUrl.split("?")[0];
    console.log(`${new Date().toISOString()} ${req.method} ${path} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

app.get("/health", (req, res) => {
  try {
    db.prepare("SELECT 1 FROM internships LIMIT 1").get();
    res.json({ status: "success", data: { database: "ok" } });
  } catch (error) {
    console.error("Health check failed:", error.message);
    res.status(503).json({ status: "error", message: "Database unavailable" });
  }
});

app.use(cors({ origin: [
  "https://edyvaro-frontend.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:5500"
] }));
app.use(express.json());
app.use(express.json({ limit: "10kb" }));


const toJob = (row) => ({ ...row, skills: JSON.parse(row.skills) });
const find = (id) => db.prepare("SELECT * FROM internships WHERE id = ?").get(id);
const fail = (res, code, message) =>
  res.status(code).json({ status: "error", message });
const isText = (v) => typeof v === "string" && v.trim() !== "";
const isWebLink = (v) => {
  try { return ["http:", "https:"].includes(new URL(v).protocol); }
  catch { return false; }
};

const requireAdmin = (req, res, next) => {
  const key = process.env.ADMIN_KEY;
  if (!key || req.get("x-admin-key") !== key)
    return fail(res, 401, "Not authorised");
  next();
};

const applyLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: { status: "error", message: "Too many attempts. Try again later." },
});


function validate(body = {}) {
  for (const key of ["title", "domain", "location"]) {
    if (!isText(body[key])) return `${key} is required`;
  }
  if (!["Remote", "Hybrid", "On-site"].includes(body.mode))
    return "mode must be Remote, Hybrid or On-site";
  if (!Array.isArray(body.skills) || !body.skills.length || !body.skills.every(isText))
    return "skills must be a non-empty list of text";
  if (!Number.isInteger(body.openings) || body.openings < 0)
    return "openings must be a whole number, 0 or more";
  return null;
}

// Pick only the allowed fields
const clean = (b) => ({
  title: b.title.trim(), domain: b.domain.trim(), mode: b.mode,
  location: b.location.trim(), skills: JSON.stringify(b.skills),
  openings: b.openings,
});

app.get("/internships", (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  if (!Number.isSafeInteger(page) || page < 1 ||
      !Number.isInteger(limit) || limit < 1 || limit > 50)
    return fail(res, 400, "page must be 1 or more, limit must be 1 to 50");

  const total = db.prepare("SELECT COUNT(*) AS n FROM internships").get().n;
  const rows = db.prepare("SELECT * FROM internships ORDER BY id LIMIT ? OFFSET ?")
    .all(limit, (page - 1) * limit);
  res.json({
    status: "success",
    data: rows.map(toJob),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

app.get("/internships/:id", (req, res) => {
  const row = find(req.params.id);
  if (!row) return fail(res, 404, "Internship not found");
  res.json({ status: "success", data: toJob(row) });
});

app.post("/internships", (req, res) => {
  const error = validate(req.body);
  if (error) return fail(res, 400, error);
  const id = `INT-${randomUUID()}`;
  db.prepare(`INSERT INTO internships
    VALUES (@id, @title, @domain, @mode, @location, @skills, @openings)`)
    .run({ id, ...clean(req.body) });
  res.status(201).json({ status: "success", data: toJob(find(id)) });
});

app.put("/internships/:id", (req, res) => {
  const { id } = req.params;
  if (!find(id)) return fail(res, 404, "Internship not found");
  const error = validate(req.body);
  if (error) return fail(res, 400, error);
  db.prepare(`UPDATE internships SET title=@title, domain=@domain, mode=@mode,
    location=@location, skills=@skills, openings=@openings WHERE id=@id`)
    .run({ id, ...clean(req.body) });
  res.json({ status: "success", data: toJob(find(id)) });
});

app.delete("/internships/:id", (req, res) => {
  const info = db.prepare("DELETE FROM internships WHERE id = ?").run(req.params.id);
  if (!info.changes) return fail(res, 404, "Internship not found");
  res.json({ status: "success", data: { id: req.params.id } });
});

app.post("/applications", applyLimit, (req, res) => {
  const { internshipId, name, email, portfolio = "" } = req.body ?? {};

  if (!isText(name) || name.trim().length > 80)
    return fail(res, 400, "Enter your name (up to 80 characters)");
  if (!isText(email) || email.length > 120 || !/^\S+@\S+\.\S+$/.test(email.trim()))
    return fail(res, 400, "Enter a valid email");
  if (typeof portfolio !== "string" || portfolio.length > 200 ||
      (portfolio && !isWebLink(portfolio)))
    return fail(res, 400, "Portfolio must be an http or https link");
  if (!isText(internshipId) || !find(internshipId))
    return fail(res, 404, "Internship not found");

  try {
    const info = db.prepare(`INSERT INTO applications
      (internship_id, name, email, portfolio) VALUES (?, ?, ?, ?)`)
      .run(internshipId, name.trim(), email.trim().toLowerCase(), portfolio);
    res.status(201).json({ status: "success", data: { id: info.lastInsertRowid } });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE")
      return fail(res, 409, "You have already applied for this internship");
    throw error;
  }
});

app.use((req, res) => fail(res, 404, "Route not found"));

app.use((err, req, res, next) => {
  const code = err.status || 500;
  if (code === 500) console.error(err.message);
  fail(res, code, code === 500 ? "Server error" : "Invalid request body");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on port ${PORT}`));