import { HttpApiBuilder } from "@effect/platform";
import { Effect as E } from "effect";
import { dogApi } from "../definition";
import { BreedRepo } from "../../service/breedRepo";
import { DogApiClient } from "../../service/dogApiClient";
import { ImageRepo } from "../../service/imageRepo";
import { HANDLERS_ROUTES, ERROR_MESSAGES, ALLOWED_EXTENSIONS } from "../../common";

export const breedsLive = HttpApiBuilder.group(dogApi, "Breeds", (handlers) =>
	handlers
		.handle(HANDLERS_ROUTES.BREEDS.LIST, ({ urlParams }) =>
			E.gen(function* () {
				const breedRepo = yield* BreedRepo;
				return yield* breedRepo.getAllBreeds(urlParams.page, urlParams.limit);
			})
		)
		.handle(HANDLERS_ROUTES.BREEDS.BY_ID, ({ path }) =>
			E.gen(function* () {
				const breedRepo = yield* BreedRepo;
				return yield* breedRepo.getBreedById(path.id);
			})
		)
		.handle(HANDLERS_ROUTES.BREEDS.IMPORT, () =>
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
		.handle(HANDLERS_ROUTES.BREEDS.UPLOAD_IMAGE, ({ path, request }) =>
			E.gen(function* () {
				const breedRepo = yield* BreedRepo;
				const imageRepo = yield* ImageRepo;
				const persisted = yield* request.multipart;

				const files = persisted.file;
				const file = files[0];
				if (!file) {
					return yield* E.fail("No file uploaded");
				}
				if (typeof file === "string" || !("path" in file)) {
					return yield* E.fail("Invalid file upload");
				}

				const filename = file.name;
				const extension = filename.substring(filename.lastIndexOf("."));
				if (!ALLOWED_EXTENSIONS.includes(extension.toLowerCase())) {
					return yield* E.fail(ERROR_MESSAGES.INVALID_FILE_TYPE);
				}

				const breed = yield* breedRepo.getBreedById(path.id);
				if (!breed) {
					return yield* E.fail(ERROR_MESSAGES.BREED_NOT_FOUND(path.id));
				}

				const fileBuffer = yield* E.promise(() => import("fs").then((fs) => fs.promises.readFile(file.path)));
				const savedFilename = yield* imageRepo.saveImage(path.id, fileBuffer, extension);

				const imageData = {
					id: savedFilename,
					width: 0,
					height: 0,
					url: new URL(`http://localhost:3000/breeds/${path.id}/image`).href,
				};
				yield* breedRepo.attachImage(path.id, imageData);
				return imageData;
			}).pipe(E.mapError((e) => String(e)))
		)
		.handle(HANDLERS_ROUTES.BREEDS.DELETE_IMAGE, ({ path }) =>
			E.gen(function* () {
				const breedRepo = yield* BreedRepo;
				const imageRepo = yield* ImageRepo;

				const breed = yield* breedRepo.getBreedById(path.id);

				if (breed.image) {
					yield* imageRepo.deleteImage(breed.image.id);
				}

				yield* breedRepo.deleteImageFromBreed(path.id);
			}).pipe(E.mapError((e) => String(e)))
		)
);
