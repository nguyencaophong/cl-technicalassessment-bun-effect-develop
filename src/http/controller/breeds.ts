import {
	HttpApiBuilder,
	HttpApiEndpoint,
	HttpApiGroup,
	HttpApiSchema,
} from "@effect/platform";
import { Effect as E, pipe, Schema as S } from "effect";
import { dogApi } from "../definition";
import { BreedRepo } from "../../service/breedRepo";

// Implement the breeds group. Look at definition.ts for the group definition.
export const breedsLive = HttpApiBuilder.group(dogApi, "Breeds", (handlers) =>
	pipe(
		handlers,
		(handlers) =>
			handlers.handle("breeds", () =>
				E.gen(function* () {
					const breedRepo = yield* BreedRepo;
					return yield* breedRepo.getAllBreeds;
				})
			),
		(handlers) =>
			handlers.handle("single-breed", ({ path }) =>
				E.gen(function* () {
					const breedRepo = yield* BreedRepo;

					return yield* breedRepo.getBreedById(path.id);
				})
			)
	)
);
