import { Effect as E } from "effect";
import type { Breed } from "../schema/breed";
import { MongoDBService } from "../infrastructure/mongodb";

export class BreedRepo extends E.Service<BreedRepo>()("BreedRepo", {
	effect: E.gen(function* () {
		const { db } = yield* MongoDBService;
		const collection = db.collection<Breed>("breeds");

		const getAllBreeds = E.promise(async () => {
			const breeds = await collection.find({}).toArray();
			return breeds.map(({ _id, ...breed }) => breed);
		});

		const getBreedById = (id: number) =>
			E.gen(function* () {
				const doc = yield* E.promise(() => collection.findOne({ id }));

				if (!doc) {
					return yield* E.fail(`Breed with id ${id} not found`);
				}

				const { _id, ...breed } = doc;
				return breed;
			});

		const createBreed = (breed: Breed) =>
			E.gen(function* () {
				yield* E.promise(() => collection.insertOne(breed as any));
				yield* E.logInfo(`Created breed: ${breed.name}`);
				return breed;
			});

		const importBreeds = (breeds: Breed[], batchSize = 20) =>
			E.gen(function* () {
				const deleteResult = yield* E.promise(() => collection.deleteMany({}));
				yield* E.logInfo(`Deleted ${deleteResult.deletedCount} existing breeds`);

				if (breeds.length === 0) {
					return { deleted: deleteResult.deletedCount, imported: 0 };
				}

				const batches = [];
				for (let i = 0; i < breeds.length; i += batchSize) {
					batches.push(breeds.slice(i, i + batchSize));
				}

				let totalImported = 0;
				for (const batch of batches) {
					yield* E.promise(() => collection.insertMany(batch as any));
					totalImported += batch.length;
					yield* E.logInfo(`Batch imported: ${totalImported}/${breeds.length}`);
				}

				return {
					deleted: deleteResult.deletedCount,
					imported: totalImported,
				};
			});

		return {
			getAllBreeds,
			getBreedById,
			createBreed,
			importBreeds,
		};
	}),
}) {}
