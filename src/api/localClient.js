// Local data layer for Momentum Planner. No server and no account:
// tasks, events, and the KC Business save game are stored in the
// browser's localStorage on this device. The interface mirrors what
// the pages already call (list/create/update/delete, auth.me), so
// swapping this for a hosted database later only means changing
// this one file.

const PROFILE_KEY = "momentum_planner_profile";

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Sort spec can be a string ("due_date" / "-created_date"), an object
// ({ due_date: 1 } / { start_time: -1 }), or absent. Records missing
// the sort field always go last, whichever direction is requested.
function sortRecords(records, sort) {
  let field = null;
  let direction = 1;
  if (typeof sort === "string" && sort) {
    direction = sort.startsWith("-") ? -1 : 1;
    field = sort.replace(/^-/, "");
  } else if (sort && typeof sort === "object") {
    const entries = Object.entries(sort);
    if (entries.length) {
      field = entries[0][0];
      direction = entries[0][1] < 0 ? -1 : 1;
    }
  }
  if (!field) return [...records];
  return [...records].sort((a, b) => {
    const av = a[field];
    const bv = b[field];
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    if (av < bv) return -1 * direction;
    if (av > bv) return 1 * direction;
    return 0;
  });
}

function matches(record, criteria) {
  return Object.entries(criteria || {}).every(([key, value]) => record[key] === value);
}

// Normalizes the calling conventions the pages use:
// list(), list({ sort: { due_date: 1 } }), list({ limit: 100 }),
// and the positional list(sort, limit) form.
function parseListArgs(args) {
  let sort;
  let limit = 500;
  let skip = 0;
  let criteria = {};
  const [first, second] = args;
  if (typeof first === "string") {
    sort = first;
    if (typeof second === "number") limit = second;
  } else if (first && typeof first === "object") {
    sort = first.sort;
    if (typeof first.limit === "number") limit = first.limit;
    if (typeof first.skip === "number") skip = first.skip;
    if (typeof first.offset === "number") skip = first.offset;
    criteria = first.filter || first.query || first.criteria || {};
    if (typeof second === "number") limit = second;
  }
  return { sort, limit, skip, criteria };
}

function makeEntity(storageKey, defaults = {}) {
  const readAll = () => {
    const stored = readJSON(storageKey, []);
    return Array.isArray(stored) ? stored : [];
  };
  const writeAll = (records) => writeJSON(storageKey, records);

  return {
    async list(...args) {
      const { sort, limit, skip, criteria } = parseListArgs(args);
      return sortRecords(readAll().filter((r) => matches(r, criteria)), sort)
        .slice(skip, skip + limit);
    },
    async filter(criteria = {}, sort, limit = 500) {
      return sortRecords(readAll().filter((r) => matches(r, criteria)), sort).slice(0, limit);
    },
    async get(id) {
      return readAll().find((r) => r.id === id) || null;
    },
    async create(data = {}) {
      const now = new Date().toISOString();
      const { id: _ignored, ...rest } = data;
      const record = {
        ...defaults,
        ...rest,
        id: crypto.randomUUID(),
        created_date: now,
        updated_date: now,
      };
      const records = readAll();
      records.push(record);
      writeAll(records);
      return record;
    },
    async bulkCreate(items = []) {
      const created = [];
      for (const item of items) created.push(await this.create(item));
      return created;
    },
    async update(id, data = {}) {
      const records = readAll();
      const index = records.findIndex((r) => r.id === id);
      if (index === -1) throw new Error("Record not found");
      const { id: _ignored, created_date: _created, ...rest } = data;
      records[index] = { ...records[index], ...rest, updated_date: new Date().toISOString() };
      writeAll(records);
      return records[index];
    },
    async delete(id) {
      writeAll(readAll().filter((r) => r.id !== id));
      return { id };
    },
  };
}

const Task = makeEntity("momentum_planner_tasks", {
  description: "",
  is_completed: false,
  category: "personal",
  priority: "medium",
});
const Event = makeEntity("momentum_planner_events", {
  description: "",
  location: "",
  category: "personal",
});
const KCGame = makeEntity("momentum_planner_kc_game", {
  money: 0,
  inventory: {},
  lifetime_earnings: 0,
});

// No login: this is Casey's planner on her own device. The profile is
// kept in localStorage so updateMe() persists like a real account would.
const DEFAULT_PROFILE = { id: "local-user", full_name: "Casey Goldstein", email: "" };

const auth = {
  async me() {
    return { ...DEFAULT_PROFILE, ...readJSON(PROFILE_KEY, {}) };
  },
  async updateMe(data = {}) {
    const profile = { ...(await auth.me()), ...data, id: DEFAULT_PROFILE.id };
    writeJSON(PROFILE_KEY, profile);
    return profile;
  },
  async isAuthenticated() {
    return true;
  },
  logout() {},
  redirectToLogin() {},
};

// No AI or file-upload service is connected in this version. These
// stubs fail soft instead of crashing: InvokeLLM explains itself, and
// UploadFile stores small files locally as data URLs.
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
const integrations = {
  Core: {
    async InvokeLLM() {
      return "AI suggestions aren't available in this version of Momentum Planner.";
    },
    async UploadFile({ file } = {}) {
      if (!file) throw new Error("No file provided");
      if (file.size > MAX_UPLOAD_BYTES) {
        throw new Error("File is too large to store on this device (2 MB max).");
      }
      const file_url = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      return { file_url };
    },
  },
};

export const localClient = {
  entities: { Task, Event, KCGame },
  auth,
  integrations,
};
