const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "data", "db.json");

function ensureDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(
      DB_PATH,
      JSON.stringify(
        {
          users: [],
          addresses: [],
          orders: [],
          wallet: {},
          supportTickets: [],
          otpSessions: [],
        },
        null,
        2
      )
    );
  }
}

function readDb() {
  ensureDb();
  const db = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  if (!Array.isArray(db.otpSessions)) db.otpSessions = [];
  return db;
}

function writeDb(next) {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(next, null, 2));
}

function now() {
  return Date.now();
}

function id(prefix) {
  return `${prefix}${Math.random().toString(36).slice(2, 8)}${now().toString().slice(-6)}`;
}

module.exports = { readDb, writeDb, now, id };

