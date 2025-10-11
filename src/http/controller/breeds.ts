import { HttpApiBuilder } from "@effect/platform";
import { Effect as E } from "effect";
import { dogApi } from "../definition";
import { BreedRepo } from "../../service/breedRepo";
import { DogApiClient } from "../../service/dogApiClient";
import { HANDLERS_ROUTES } from "../../common";

export const breedsLive = HttpApiBuilder.group(dogApi, "Breeds", (handlers) =>
	handlers
		.handle(HANDLERS_ROUTES.BREEDS, ({ urlParams }) =>
			E.gen(function* () {
				const breedRepo = yield* BreedRepo;
				return yield* breedRepo.getAllBreeds(urlParams.page, urlParams.limit);
			})
		)
		.handle(HANDLERS_ROUTES.BREED_BY_ID, ({ path }) =>
			E.gen(function* () {
				const breedRepo = yield* BreedRepo;
				return yield* breedRepo.getBreedById(path.id);
			})
		)
		.handle(HANDLERS_ROUTES.IMPORT_BREEDS, () =>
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
);
