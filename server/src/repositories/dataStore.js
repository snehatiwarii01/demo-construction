const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const schemas = require('../models/schemas');

const isVercel = Boolean(process.env.VERCEL);
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : isVercel
    ? path.join(os.tmpdir(), 'apexbuild-data')
    : path.join(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let useMongo = false;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({}, null, 2), 'utf8');
  }
}

function readLocalDb() {
  ensureDataDir();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw || '{}');
  } catch {
    return {};
  }
}

function writeLocalDb(data) {
  ensureDataDir();
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

function matchesQuery(item, query = {}) {
  return Object.entries(query).every(([key, value]) => {
    if (value === undefined) return true;
    if (value && typeof value === 'object' && '$ne' in value) {
      return item[key] !== value.$ne;
    }
    return item[key] === value;
  });
}

function createLocalCollectionAdapter(collectionName) {
  return {
    async find(query = {}, sortObj = { createdAt: -1 }) {
      const db = readLocalDb();
      let list = (db[collectionName] || []).filter((doc) => matchesQuery(doc, query));
      const [sortKey, sortDir] = Object.entries(sortObj)[0] || ['createdAt', -1];
      list = [...list].sort((a, b) => {
        const av = a[sortKey] ?? '';
        const bv = b[sortKey] ?? '';
        if (av < bv) return sortDir === 1 ? -1 : 1;
        if (av > bv) return sortDir === 1 ? 1 : -1;
        return 0;
      });
      return list;
    },
    async findOne(query = {}) {
      const db = readLocalDb();
      return (db[collectionName] || []).find((doc) => matchesQuery(doc, query)) || null;
    },
    async findById(id) {
      const db = readLocalDb();
      return (db[collectionName] || []).find((doc) => doc._id === String(id)) || null;
    },
    async create(payload) {
      const db = readLocalDb();
      if (!db[collectionName]) db[collectionName] = [];
      const now = new Date().toISOString();
      const doc = {
        _id: crypto.randomUUID(),
        ...payload,
        createdAt: payload.createdAt || now,
        updatedAt: now,
      };
      db[collectionName].push(doc);
      writeLocalDb(db);
      return doc;
    },
    async findByIdAndUpdate(id, updates) {
      const db = readLocalDb();
      const list = db[collectionName] || [];
      const idx = list.findIndex((doc) => doc._id === String(id));
      if (idx === -1) return null;
      const cleanUpdates = { ...updates };
      delete cleanUpdates._id;
      list[idx] = { ...list[idx], ...cleanUpdates, updatedAt: new Date().toISOString() };
      db[collectionName] = list;
      writeLocalDb(db);
      return list[idx];
    },
    async findOneAndUpdate(query, updates, options = {}) {
      const db = readLocalDb();
      if (!db[collectionName]) db[collectionName] = [];
      const idx = db[collectionName].findIndex((doc) => matchesQuery(doc, query));
      const now = new Date().toISOString();
      if (idx === -1) {
        if (!options.upsert) return null;
        const created = {
          _id: crypto.randomUUID(),
          ...query,
          ...updates,
          createdAt: now,
          updatedAt: now,
        };
        db[collectionName].push(created);
        writeLocalDb(db);
        return created;
      }
      const cleanUpdates = { ...updates };
      delete cleanUpdates._id;
      db[collectionName][idx] = { ...db[collectionName][idx], ...cleanUpdates, updatedAt: now };
      writeLocalDb(db);
      return db[collectionName][idx];
    },
    async findByIdAndDelete(id) {
      const db = readLocalDb();
      const list = db[collectionName] || [];
      const idx = list.findIndex((doc) => doc._id === String(id));
      if (idx === -1) return null;
      const [removed] = list.splice(idx, 1);
      db[collectionName] = list;
      writeLocalDb(db);
      return removed;
    },
    async countDocuments(query = {}) {
      const db = readLocalDb();
      return (db[collectionName] || []).filter((doc) => matchesQuery(doc, query)).length;
    },
    async exportAll() {
      const db = readLocalDb();
      return db[collectionName] || [];
    },
  };
}

function createMongoAdapter(model) {
  return {
    async find(query = {}, sortObj = { createdAt: -1 }) {
      return model.find(query).sort(sortObj).lean();
    },
    async findOne(query = {}) {
      return model.findOne(query).lean();
    },
    async findById(id) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      return model.findById(id).lean();
    },
    async create(payload) {
      const doc = await model.create(payload);
      return doc.toObject();
    },
    async findByIdAndUpdate(id, updates) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      return model.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
    },
    async findOneAndUpdate(query, updates, options = {}) {
      return model.findOneAndUpdate(query, updates, { new: true, ...options }).lean();
    },
    async findByIdAndDelete(id) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      return model.findByIdAndDelete(id).lean();
    },
    async countDocuments(query = {}) {
      return model.countDocuments(query);
    },
    async exportAll() {
      return model.find({}).lean();
    },
  };
}

async function connectDatabase() {
  const uri = process.env.MONGO_URI;
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
      useMongo = true;
      console.log('[DB] Connected to MongoDB via Mongoose.');
      return { mode: 'mongodb' };
    } catch (err) {
      console.warn(`[DB] MongoDB unavailable (${err.message}). Using local persistent JSON store.`);
    }
  } else {
    console.log('[DB] No MONGO_URI configured. Using local persistent JSON store.');
  }
  useMongo = false;
  ensureDataDir();
  return { mode: 'local-json' };
}

function getRepo(name) {
  if (useMongo) {
    return createMongoAdapter(schemas[name]);
  }
  return createLocalCollectionAdapter(name);
}

function getDbMode() {
  return useMongo ? 'mongodb' : 'local-json';
}

module.exports = {
  connectDatabase,
  getRepo,
  getDbMode,
  DATA_DIR,
  DB_FILE,
};
