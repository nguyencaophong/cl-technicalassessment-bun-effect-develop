import { HttpApiBuilder } from "@effect/platform";
import { Effect as E } from "effect";
import { dogApi } from "../definition";
import { BreedRepo } from "../../service/breedRepo";
import { DogApiClient } from "../../service/dogApiClient";

export const breedsLive = HttpApiBuilder.group(dogApi, "Breeds", (handlers) =>
	handlers
		.handle("breeds", () =>
			E.gen(function* () {
				const breedRepo = yield* BreedRepo;
				return yield* breedRepo.getAllBreeds;
			})
		)
		.handle("single-breed", ({ path }) =>
			E.gen(function* () {
				const breedRepo = yield* BreedRepo;
				return yield* breedRepo.getBreedById(path.id);
			})
		)
		.handle("import-breeds", () =>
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
