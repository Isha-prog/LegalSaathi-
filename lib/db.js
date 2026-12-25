// MongoDB connection, cached across warm serverless invocations.
// The driver is imported lazily so routes that don't need the database
// (like /api/chat) keep working even if MONGODB_URI is not set.

let clientPromise = globalThis.__lsMongoClientPromise;

export function dbConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

export async function getDb() {
  if (!dbConfigured()) {
    const err = new Error("MONGODB_URI is not set");
    err.code = "DB_NOT_CONFIGURED";
    throw err;
  }
  if (!clientPromise) {
    const { MongoClient } = await import("mongodb");
    const client = new MongoClient(process.env.MONGODB_URI, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    clientPromise = client.connect().then(async (c) => {
      const db = c.db(process.env.MONGODB_DB || "legalsaathi");
      // Idempotent; cheap after the first run.
      await Promise.all([
        db.collection("users").createIndex({ email: 1 }, { unique: true }),
        db.collection("cases").createIndex({ userId: 1, caseId: 1 }, { unique: true }),
        db.collection("cases").createIndex({ userId: 1, updatedAt: -1 }),
      ]);
      return c;
    });
    clientPromise.catch(() => {
      clientPromise = undefined;
      globalThis.__lsMongoClientPromise = undefined;
    });
    globalThis.__lsMongoClientPromise = clientPromise;
  }
  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB || "legalsaathi");
}
