import { Effect as E } from "effect";
import type { Breed } from "../schema/breed";
import type { Image } from "../schema/breed";
import { MongoDBService } from "../infrastructure/mongodb";
import {
	AppError,
	BATCH_SIZE,
	DEFAULT_LIMIT,
	DEFAULT_PAGE,
	ERROR_MESSAGES,
	calculateTotalPages,
	chunkArray,
} from "../common";

// Breed filters interface
export interface BreedFilters {
	name?: string;
	breed_group?: string;
	origin?: string;
	temperament?: string;
	sort?: string;
	order?: string;
}

export class BreedRepo extends E.Service<BreedRepo>()("BreedRepo", {
	effect: E.gen(function* () {
		const { db } = yield* MongoDBService;
		const collection = db.collection<Breed>("breeds");

		const getAllBreeds = (page = DEFAULT_PAGE, limit = DEFAULT_LIMIT, filters: BreedFilters = {}) =>
			E.gen(function* () {
				if (page < 1) {
					return yield* E.fail(AppError.badRequest("Page must be greater than 0"));
				}
				if (limit < 1 || limit > 100) {
					return yield* E.fail(AppError.badRequest("Limit must be between 1 and 100"));
				}

				// Build MongoDB query for filtering
				const query: Record<string, unknown> = {};

				if (filters.name) {
					query.name = { $regex: filters.name, $options: "i" }; // Case-insensitive partial match
				}
				if (filters.breed_group) {
					query.breed_group = { $regex: filters.breed_group, $options: "i" };
				}
				if (filters.origin) {
					query.origin = { $regex: filters.origin, $options: "i" };
				}
				if (filters.temperament) {
					query.temperament = { $regex: filters.temperament, $options: "i" };
				}

				// Build sort options
				const sortField = filters.sort ?? "_id";
				const sortOrder = filters.order === "desc" ? -1 : 1;
				const sortOptions: Record<string, 1 | -1> = { [sortField]: sortOrder };

				// Count total documents matching query
				const total = yield* E.promise(() => collection.countDocuments(query));
				const totalPages = calculateTotalPages(total, limit);

				if (total > 0 && page > totalPages) {
					return yield* E.fail(AppError.badRequest(`Page ${page} exceeds total pages ${totalPages}`));
				}

				console.log(query, sortOptions);
				const skip = (page - 1) * limit;
				const breeds = yield* E.promise(() =>
					collection.find(query).sort(sortOptions).skip(skip).limit(limit).toArray()
				);

				return {
					data: breeds.map(({ _id, ...breed }) => breed),
					pagination: {
						page,
						limit,
						total,
						totalPages,
					},
					filters: Object.keys(filters).length > 0 ? filters : undefined,
				};
			});

		const getBreedById = (id: number) =>
			E.gen(function* () {
				const doc = yield* E.promise(() => collection.findOne({ id }));

				if (!doc) {
					return yield* E.fail(AppError.notFound(ERROR_MESSAGES.BREED_NOT_FOUND(id)));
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
				const result = yield* E.promise(() =>
					collection.findOneAndUpdate({ id: breedId }, { $set: { image: imageData } }, { returnDocument: "after" })
				);

				if (!result) {
					return yield* E.fail(AppError.notFound(ERROR_MESSAGES.BREED_NOT_FOUND(breedId)));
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
					return yield* E.fail(AppError.notFound(ERROR_MESSAGES.BREED_NOT_FOUND(breedId)));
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
