/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

function transpile(sourcePath) {
  return ts.transpileModule(fs.readFileSync(sourcePath, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
}

function loadModule(sourcePath, stubs = {}) {
  const loaded = { exports: {} };
  const localRequire = (id) =>
    Object.prototype.hasOwnProperty.call(stubs, id) ? stubs[id] : require(id);
  new Function("exports", "require", "module", transpile(sourcePath))(
    loaded.exports,
    localRequire,
    loaded,
  );
  return loaded.exports;
}

const display = loadModule("lib/feedback-display.ts");
const responseStub = {
  NextResponse: {
    json: (data, init) => ({ data, status: init && init.status ? init.status : 200 }),
  },
};

function row(id, rating, comment, createdAt, showOnSite = true, name = null, user = null) {
  return { id, name, rating, comment, createdAt, showOnSite, user };
}

let findManyArgs;
let findManyResult = [];
const route = loadModule("app/api/feedback/public/route.ts", {
  "next/server": responseStub,
  "@/lib/feedback-display": display,
  "@/lib/prisma": {
    prisma: {
      feedback: {
        findMany: async (args) => {
          findManyArgs = args;
          return findManyResult;
        },
      },
    },
  },
});

function callPublicApi(rows) {
  findManyResult = rows;
  findManyArgs = undefined;
  return route.GET();
}

async function verifyPublicApi() {
  let result = await callPublicApi([]);
  assert.deepEqual(result.data, { feedbacks: [], totalFeedback: 0 });
  assert.equal(findManyArgs.where, undefined, "no showOnSite filter exists");
  assert.equal(findManyArgs.orderBy, undefined, "ranking is done in shared selection");
  assert.deepEqual(findManyArgs.select, {
    id: true,
    name: true,
    rating: true,
    comment: true,
    createdAt: true,
    showOnSite: true,
    user: { select: { name: true } },
  });

  result = await callPublicApi([row("one", 5, "Excellent")]);
  assert.equal(result.data.feedbacks.length, 1);
  assert.equal(result.data.totalFeedback, 1);
  assert.equal(result.data.feedbacks[0].id, "one");

  result = await callPublicApi([
    row("two", 4, "Good"),
    row("one", 5, "Excellent"),
  ]);
  assert.equal(result.data.feedbacks.length, 2);
  assert.deepEqual(result.data.feedbacks.map((f) => f.rating), [5, 4]);

  result = await callPublicApi([
    row("c", 3, "Third"),
    row("a", 5, "First"),
    row("b", 4, "Second"),
  ]);
  assert.equal(result.data.feedbacks.length, 3);
  assert.deepEqual(result.data.feedbacks.map((f) => f.rating), [5, 4, 3]);

  const currentData = [
    row("d10aa235", 4, 'It most correctly answers to the constitutional question through "SAMVI"', "2026-12-01T19:19:01.000Z", false),
    row("a214bcad", 5, "Excellent user experience", "2026-12-01T18:34:36.000Z", false),
    row("e74d67e4", 2, null, "2026-12-01T10:50:35.000Z", true),
    row("7eebc704", 4, "sfhg", "2026-11-27T13:05:05.000Z", false),
  ];
  result = await callPublicApi(currentData);
  assert.equal(result.data.totalFeedback, 4);
  assert.equal(result.data.feedbacks.length, 3);
  assert.deepEqual(result.data.feedbacks.map((f) => f.id), ["a214bcad", "d10aa235", "7eebc704"]);
  assert.equal(result.data.feedbacks.some((f) => f.showOnSite === false), true);
  assert.equal(result.data.feedbacks.some((f) => f.comment === null), false, "NULL comment record is ranked 4th and excluded only by the 3-card capacity");

  result = await callPublicApi([
    row("hidden-null", 2, null, "2026-12-01T10:50:35.000Z", true),
  ]);
  assert.equal(result.data.feedbacks.length, 1, "NULL comment and published flag do not remove the only record");
  assert.equal(result.data.feedbacks[0].comment, null);

  result = await callPublicApi([
    row("old", 4, "Older", "2026-01-01T00:00:00.000Z", false),
    row("new", 4, "Newer", "2026-03-01T00:00:00.000Z", false),
    row("mid", 4, "Middle", "2026-02-01T00:00:00.000Z", false),
    row("low", 5, "Higher", "2025-01-01T00:00:00.000Z", false),
  ]);
  assert.deepEqual(result.data.feedbacks.map((f) => f.id), ["low", "new", "mid"]);

  result = await callPublicApi([
    row("blank", 5, "   ", "2026-01-01T00:00:00.000Z", false),
    row("named", 4, "Comment", "2026-02-01T00:00:00.000Z", false),
  ]);
  assert.equal(result.data.feedbacks.length, 2, "blank comments are kept");
  assert.equal(result.data.feedbacks[0].name, null, "missing names are preserved for UI fallback");

  assert.equal(result.status, 200);
}

async function verifyPublicIdentity() {
  const result = await callPublicApi([
    row("registered", 5, "Great", "2026-12-02T00:00:00.000Z", false, null, { name: "Arjun" }),
    row("second", 5, "Nice", "2026-12-01T00:00:00.000Z", false, null, { name: "Priya" }),
    row("guest", 4, "Guest note", "2026-11-30T00:00:00.000Z", false, "Guest Name", null),
    row("historical", 4, "Old", "2026-11-29T00:00:00.000Z", false, null, null),
  ]);
  assert.deepEqual(result.data.feedbacks.map((f) => f.name), ["Arjun", "Priya", "Guest Name"]);
  assert.equal(result.data.feedbacks.every((f) => !("user" in f)), true, "user relation is not leaked");
  assert.equal(result.data.feedbacks.every((f) => !("email" in f)), true, "email is never exposed");

  const unnamedAccount = await callPublicApi([
    row("no-name", 5, "Comment", "2026-12-03T00:00:00.000Z", false, "Spoofed", { name: null }),
  ]);
  assert.equal(unnamedAccount.data.feedbacks[0].name, null);
  assert.equal(display.displayName(unnamedAccount.data.feedbacks[0].name), "Anonymous");

  const historical = await callPublicApi([
    row("old", 3, "Old", "2026-01-01T00:00:00.000Z", false, null, null),
  ]);
  assert.equal(historical.data.feedbacks[0].name, null);
  assert.equal(display.displayName(historical.data.feedbacks[0].name), "Anonymous");
}

let session = { id: "admin-1" };
let userRecord = { id: "admin-1", role: "ADMIN", status: "ACTIVE", isDeleted: false };
let existingFeedback = { id: "f1", showOnSite: false, rating: 5, comment: "x" };
let updatedWith;
const adminRoute = loadModule("app/api/admin/feedback/[id]/route.ts", {
  "next/server": responseStub,
  "@/lib/auth": { getAdminSession: async () => session },
  "@/lib/prisma": {
    prisma: {
      user: { findUnique: async () => userRecord },
      feedback: {
        findUnique: async () => existingFeedback,
        update: async (args) => {
          updatedWith = args;
          return { ...existingFeedback, ...args.data };
        },
      },
    },
  },
});

let adminListRows = [];
const adminListRoute = loadModule("app/api/admin/feedback/route.ts", {
  "next/server": responseStub,
  "@/lib/auth": { getAdminSession: async () => session },
  "@/lib/feedback-display": display,
  "@/lib/prisma": {
    prisma: {
      user: { findUnique: async () => userRecord },
      feedback: { findMany: async () => adminListRows },
    },
  },
});

async function patch(body, currentSession = session, currentUser = userRecord) {
  session = currentSession;
  userRecord = currentUser;
  updatedWith = undefined;
  return adminRoute.PATCH(
    { json: async () => body },
    { params: Promise.resolve({ id: "f1" }) },
  );
}

async function verifyAdminModeration() {
  let adminResult = await patch({ showOnSite: true });
  assert.equal(adminResult.status, 200);
  assert.deepEqual(updatedWith.data, { showOnSite: true });

  adminResult = await patch({ showOnSite: false });
  assert.equal(adminResult.status, 200);
  assert.deepEqual(updatedWith.data, { showOnSite: false });
  assert.equal(updatedWith.where.id, "f1");

  adminResult = await patch({ showOnSite: "yes" });
  assert.equal(adminResult.status, 400);
  assert.equal(updatedWith, undefined);

  existingFeedback = null;
  adminResult = await patch({ showOnSite: true });
  assert.equal(adminResult.status, 404);
  existingFeedback = { id: "f1", showOnSite: false, rating: 5, comment: "x" };

  adminResult = await patch({ showOnSite: true }, null);
  assert.equal(adminResult.status, 401);
  assert.equal(updatedWith, undefined);

  adminResult = await patch(
    { showOnSite: true },
    { id: "user-1" },
    { id: "user-1", role: "USER", status: "ACTIVE", isDeleted: false },
  );
  assert.equal(adminResult.status, 401);
  assert.equal(updatedWith, undefined);

  adminResult = await patch(
    { showOnSite: true },
    { id: "admin-1" },
    { id: "admin-1", role: "ADMIN", status: "ACTIVE", isDeleted: true },
  );
  assert.equal(adminResult.status, 401);
  assert.equal(updatedWith, undefined);
}

async function verifyAdminIdentity() {
  session = { id: "admin-1" };
  userRecord = { id: "admin-1", role: "ADMIN", status: "ACTIVE", isDeleted: false };
  adminListRows = [
    row("f1", 5, "Great", "2026-12-02T00:00:00.000Z", false, null, { name: "Arjun" }),
    row("f2", 4, "Nice", "2026-12-01T00:00:00.000Z", false, null, { name: "Priya" }),
    row("f3", 4, "Guest", "2026-11-30T00:00:00.000Z", false, "Guest Name", null),
    row("f4", 3, "Old", "2026-11-29T00:00:00.000Z", false, null, null),
  ];

  const result = await adminListRoute.GET();
  assert.equal(result.status, 200);
  assert.deepEqual(result.data.feedbacks.map((f) => f.name), ["Arjun", "Priya", "Guest Name", null]);
  assert.equal(result.data.feedbacks.every((f) => !("user" in f)), true, "user relation is not leaked");
  assert.equal(result.data.feedbacks.every((f) => !("email" in f)), true, "email is never exposed");
  assert.equal(display.displayName(result.data.feedbacks[3].name), "Anonymous");

  session = null;
  const denied = await adminListRoute.GET();
  assert.equal(denied.status, 401);

  session = { id: "admin-1" };
}

async function verifySubmissionAppearsWithoutPublication() {
  const store = [
    row("existing-4", 4, "Existing", "2026-01-01T00:00:00.000Z", false),
    row("existing-3", 3, "Older", "2025-01-01T00:00:00.000Z", false),
  ];
  const submissionRoute = loadModule("app/api/feedback/route.ts", {
    "next/server": responseStub,
    "@/lib/auth": { getUserSession: async () => null },
    "@/lib/prisma": {
      prisma: {
        conversation: { findFirst: async () => null },
        feedback: {
          create: async ({ data }) => {
            const created = row("new-feedback", data.rating, data.comment, "2026-12-02T00:00:00.000Z", false);
            store.push(created);
            return created;
          },
          update: async () => ({}),
        },
      },
    },
  });

  const postResult = await submissionRoute.POST({
    json: async () => ({ rating: 5, comment: "Freshly submitted", conversationId: null }),
  });
  assert.equal(postResult.status, 200);
  assert.equal(store.length, 3);
  assert.equal(store[2].showOnSite, false, "submission stays unpublished in the DB");

  findManyResult = store;
  const getResult = await route.GET();
  assert.equal(getResult.data.totalFeedback, 3);
  assert.equal(getResult.data.feedbacks[0].id, "new-feedback", "new feedback appears without manual publication");
  assert.equal(getResult.data.feedbacks[0].showOnSite, false);
}

async function verifySubmissionIdentity() {
  const created = [];
  const accounts = { "user-1": "Arjun", "user-2": "Priya" };
  let currentSession = { id: "user-1" };
  const submissionRoute = loadModule("app/api/feedback/route.ts", {
    "next/server": responseStub,
    "@/lib/auth": { getUserSession: async () => currentSession },
    "@/lib/prisma": {
      prisma: {
        conversation: { findFirst: async () => null },
        feedback: {
          create: async ({ data }) => {
            created.push(data);
            const name = accounts[data.userId] ?? null;
            return row(
              `fb-${created.length}`,
              data.rating,
              data.comment,
              "2026-12-02T00:00:00.000Z",
              false,
              null,
              name ? { name } : null,
            );
          },
          update: async () => ({}),
        },
      },
    },
  });

  const post = async (body) => submissionRoute.POST({ json: async () => body });

  let result = await post({ rating: 5, comment: "First", name: "Spoofed" });
  assert.equal(result.status, 200);
  assert.equal(created[0].userId, "user-1", "logged-in user is linked to their account");
  assert.equal(created[0].name, undefined, "client-supplied name is not persisted");

  currentSession = { id: "user-2" };
  result = await post({ rating: 4, comment: "Second", name: "Spoofed" });
  assert.equal(created[1].userId, "user-2", "other user keeps their own identity");
  assert.equal(created[1].name, undefined);

  currentSession = { id: "user-1" };
  result = await post({ rating: 3, comment: "Third" });
  assert.equal(created[2].userId, "user-1", "every record is linked to the correct user");

  currentSession = null;
  result = await post({ rating: 4, comment: "Guest" });
  assert.equal(created[3].userId, null, "guest feedback has no user relationship");
  assert.equal(display.displayName(result.data.name), "Anonymous");
}

(async () => {
  await verifyPublicApi();
  await verifyPublicIdentity();
  await verifyAdminModeration();
  await verifyAdminIdentity();
  await verifySubmissionAppearsWithoutPublication();
  await verifySubmissionIdentity();
  console.log("feedback-api: all assertions passed");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
