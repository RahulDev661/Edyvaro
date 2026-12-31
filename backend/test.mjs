import { mkdirSync, writeFileSync } from "node:fs";

const API = "http://localhost:3000";
const email = `test${Date.now()}@example.com`;
const apply = { internshipId: "INT-101", name: "Test User", email };
const results = [`Run: ${new Date().toISOString()}`];

async function check(name, expected, path, body) {
  const options = body && {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
  const { status } = await fetch(API + path, options || {});
  const line = `${status === expected ? "PASS" : "FAIL"} | ${name} | expected ${expected}, got ${status}`;
  console.log(line);
  results.push(line);
}

await check("Health", 200, "/health");
await check("List", 200, "/internships?page=1&limit=2");
await check("Bad page", 400, "/internships?page=0");
await check("Unknown record", 404, "/internships/NO");
await check("Create without key", 401, "/internships", {});
await check("Valid application", 201, "/applications", apply);
await check("Duplicate", 409, "/applications", apply);
await check("Bad email", 400, "/applications", { ...apply, email: "x" });
await check("Bad link", 400, "/applications", { ...apply, portfolio: "javascript:alert(1)" });
await check("Unknown internship", 404, "/applications", { ...apply, internshipId: "NO" });
await check("Rate limit", 429, "/applications", apply);

mkdirSync("../evidence", { recursive: true });
writeFileSync("../evidence/api-tests.txt", results.join("\n"));