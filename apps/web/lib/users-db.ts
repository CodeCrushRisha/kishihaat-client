import { MongoClient, type Db } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var __khUsersMongoClient: MongoClient | undefined;
}

/**
 * Small Mongo helper used ONLY for BetterAuth's `user` collection
 * (role management, verification, admin lists). Domain data (crops,
 * batches, orders, payments) lives behind the Express API.
 */
export async function getUsersDb(): Promise<Db> {
  if (!global.__khUsersMongoClient) {
    global.__khUsersMongoClient = new MongoClient(
      process.env.MONGODB_URI ?? "mongodb://localhost:27017",
    );
  }
  return global.__khUsersMongoClient.db(process.env.MONGODB_DB ?? "kishihaat");
}
