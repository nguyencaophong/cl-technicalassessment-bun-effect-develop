import { Effect as E, Layer, Context } from "effect";
import { MongoClient, Db } from "mongodb";
import { MONGO_URL, DB_NAME } from "./config";

export class MongoDBService extends Context.Tag("MongoDBService")<MongoDBService, { readonly db: Db }>() {}

export const MongoDBServiceLive = Layer.effect(
	MongoDBService,
	E.promise(async () => {
		const client = new MongoClient(MONGO_URL, {
			maxPoolSize: 10,
			minPoolSize: 2,
			serverSelectionTimeoutMS: 5000,
		});

		await client.connect();
		console.log(`MongoDB connected at ${MONGO_URL}`);

		return {
			db: client.db(DB_NAME),
		};
	})
);
