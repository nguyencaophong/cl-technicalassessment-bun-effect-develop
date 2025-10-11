import { HttpApiBuilder } from "@effect/platform";
import { Effect as E } from "effect";
import { dogApi } from "../definition";
import { BreedRepo } from "../../service/breedRepo";
import { HANDLERS_ROUTES } from "../../common";

export const imagesLive = HttpApiBuilder.group(dogApi, "Images", (handlers) =>
	handlers
		.handle(HANDLERS_ROUTES.IMAGES.BY_ID, ({ path }) =>
			E.gen(function* () {
				const breedRepo = yield* BreedRepo;

				// Get image metadata by breed ID
				const image = yield* breedRepo.getImageById(path.id);
				if (!image) {
					return yield* E.fail("No image found for this breed");
				}
				return image;
			}).pipe(E.mapError((e) => String(e)))
		)
		.handle(HANDLERS_ROUTES.IMAGES.GET_RANDOM_IMAGES, ({ urlParams }) =>
			E.gen(function* () {
				const breedRepo = yield* BreedRepo;
				return yield* breedRepo.getRandomImages(urlParams.limit);
			})
		)
);
