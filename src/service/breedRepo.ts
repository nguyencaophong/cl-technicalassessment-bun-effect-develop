import { Effect as E } from "effect";
import type { Breed } from "../schema/breed";
import type { Image } from "../schema/breed";
import { MongoDBService } from "../infrastructure/mongodb";
import { BATCH_SIZE, DEFAULT_LIMIT, DEFAULT_PAGE, ERROR_MESSAGES, calculateTotalPages, chunkArray } from "../common";

export class BreedRepo extends E.Service<BreedRepo>()("BreedRepo", {
	effect: E.gen(function* () {
		const { db } = yield* MongoDBService;
		const collection = db.collection<Breed>("breeds");

		const getAllBreeds = (page = DEFAULT_PAGE, limit = DEFAULT_LIMIT) =>
			E.promise(async () => {
				const skip = (page - 1) * limit;
				const total = await collection.countDocuments();
				const breeds = await collection.find({}).skip(skip).limit(limit).toArray();

				return {
					data: breeds.map(({ _id, ...breed }) => breed),
					pagination: {
						page,
						limit,
						total,
						totalPages: calculateTotalPages(total, limit),
					},
				};
			});

		const getBreedById = (id: number) =>
			E.gen(function* () {
				const doc = yield* E.promise(() => collection.findOne({ id }));

				if (!doc) {
					return yield* E.fail(ERROR_MESSAGES.BREED_NOT_FOUND(id));
				}

				const { _id, ...breed } = doc;
				return breed;
			});

		const importBreeds = (breeds: Breed[], batchSize = BATCH_SIZE) =>
			E.gen(function* () {
				const deleteResult = yield* E.promise(() => collection.deleteMany({}));
				yield* E.logInfo(`Deleted ${deleteResult.deletedCount} existing breeds`);

				if (breeds.length === 0) {
					return { deleted: deleteResult.deletedCount, imported: 0 };
				}

				const batches = chunkArray(breeds, batchSize);

				let totalImported = 0;
				for (const batch of batches) {
					yield* E.promise(() => collection.insertMany(batch as Breed[]));
					totalImported += batch.length;
					yield* E.logInfo(`Batch imported: ${totalImported}/${breeds.length}`);
				}

				return {
					deleted: deleteResult.deletedCount,
					imported: totalImported,
				};
			});

		const attachImage = (breedId: number, imageData: Image) =>
			E.gen(function* () {
				console.log(imageData);
				const result = yield* E.promise(() => collection.updateOne({ id: breedId }, { $set: { image: imageData } }));

				if (result.matchedCount === 0) {
					return yield* E.fail(ERROR_MESSAGES.BREED_NOT_FOUND(breedId));
				}

				return imageData;
			});

		const getImageById = (imageId: string) =>
			E.gen(function* () {
				const result = yield* E.promise(() => collection.findOne({ "image.id": imageId }));
				return result?.image;
			});

		const deleteImageFromBreed = (breedId: number) =>
			E.gen(function* () {
				const result = yield* E.promise(() => collection.updateOne({ id: breedId }, { $set: { image: null } }));

				if (result.matchedCount === 0) {
					return yield* E.fail(ERROR_MESSAGES.BREED_NOT_FOUND(breedId));
				}
			});

		const getRandomImages = (limit = BATCH_SIZE) =>
			E.promise(async () => {
				const breeds = await collection
					.aggregate([{ $match: { image: { $ne: null } } }, { $sample: { size: limit } }])
					.toArray();
				return breeds.map((breed) => breed.image).filter((img): img is Image => img !== null);
			});

		return {
			getAllBreeds,
			getBreedById,
			importBreeds,
			attachImage,
			deleteImageFromBreed,
			getRandomImages,
			getImageById,
		};
	}),
}) {}
