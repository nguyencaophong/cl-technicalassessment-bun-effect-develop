import { HttpApiBuilder } from "@effect/platform";
import { Effect as E } from "effect";
import { dogApi } from "../definition";
import { BreedRepo } from "../../service/breedRepo";
import { DogApiClient } from "../../service/dogApiClient";
import { ImageRepo } from "../../service/imageRepo";
import { HANDLERS_ROUTES, ERROR_MESSAGES, ALLOWED_EXTENSIONS, toSnakeCase, AppError } from "../../common";
import { handleAppError } from "../errorHandler";

export const breedsLive = HttpApiBuilder.group(dogApi, "Breeds", (handlers) =>
	handlers
		.handle(HANDLERS_ROUTES.BREEDS.LIST, ({ urlParams }) =>
			handleAppError(
				E.gen(function* () {
					const breedRepo = yield* BreedRepo;

					const filters = {
						name: urlParams.name,
						breed_group: urlParams.breed_group,
						origin: urlParams.origin,
						temperament: urlParams.temperament,
						sort: urlParams.sort,
						order: urlParams.order,
					};

					return yield* breedRepo.getAllBreeds(urlParams.page, urlParams.limit, filters);
				})
			)
		)
		.handle(HANDLERS_ROUTES.BREEDS.BY_ID, ({ path }) =>
			handleAppError(
				E.gen(function* () {
					const breedRepo = yield* BreedRepo;
					return yield* breedRepo.getBreedById(path.id);
				})
			)
		)
		.handle(HANDLERS_ROUTES.BREEDS.IMPORT, () =>
			handleAppError(
				E.gen(function* () {
					const dogApi = yield* DogApiClient;
					const breedRepo = yield* BreedRepo;
					const breeds = yield* dogApi.fetchBreeds;
					const result = yield* breedRepo.importBreeds(breeds);
					return {
						deleted: result.deleted,
						imported: result.imported,
						message: `Successfully imported ${result.imported} breeds (deleted ${result.deleted} old breeds)`,
					};
				})
			)
		)
		.handle(HANDLERS_ROUTES.BREEDS.UPLOAD_IMAGE, ({ path, request }) =>
			handleAppError(
				E.gen(function* () {
					const breedRepo = yield* BreedRepo;
					const imageRepo = yield* ImageRepo;
					const persisted = yield* request.multipart;

					const files = persisted.file;
					const file = files[0];
					if (!file) {
						return yield* E.fail(AppError.badRequest(ERROR_MESSAGES.NO_FILE_UPLOADED));
					}
					if (typeof file === "string" || !("path" in file)) {
						return yield* E.fail(AppError.badRequest(ERROR_MESSAGES.INVALID_FILE_UPLOAD));
					}

					const originalFilename = file.name;
					const extension = originalFilename.substring(originalFilename.lastIndexOf("."));
					const nameFile = originalFilename.substring(0, originalFilename.lastIndexOf("."));
					if (!ALLOWED_EXTENSIONS.includes(extension.toLowerCase())) {
						return yield* E.fail(AppError.badRequest(ERROR_MESSAGES.INVALID_FILE_TYPE));
					}

					const breed = yield* breedRepo.getBreedById(path.id);
					// breed NotFound handled by getBreedById (throws AppError.notFound)

					if (breed.image) {
						yield* imageRepo
							.deleteImage(breed.image.id)
							.pipe(E.catchAll(() => E.logWarning(`Old image ${breed.image?.id} not found or already deleted`)));
					}

					const sanitizedName = toSnakeCase(nameFile);
					const fileBuffer = yield* E.promise(() => import("fs").then((fs) => fs.promises.readFile(file.path)));
					const savedFilename = yield* imageRepo.saveImage(sanitizedName, fileBuffer, extension);

					const imageData = {
						id: breed.reference_image_id,
						width: 0,
						height: 0,
						url: `http://localhost:3000/images/${savedFilename}`,
					};
					yield* breedRepo.attachImage(path.id, imageData);
					return imageData;
				})
			)
		)
		.handle(HANDLERS_ROUTES.BREEDS.DELETE_IMAGE, ({ path }) =>
			handleAppError(
				E.gen(function* () {
					const breedRepo = yield* BreedRepo;
					const imageRepo = yield* ImageRepo;

					const breed = yield* breedRepo.getBreedById(path.id);

					if (breed.image) {
						yield* imageRepo.deleteImage(breed.image.id);
					}

					yield* breedRepo.deleteImageFromBreed(path.id);
				})
			)
		)
);
