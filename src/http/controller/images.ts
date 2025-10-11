import { HttpApiBuilder } from "@effect/platform";
import { Effect as E } from "effect";
import { dogApi } from "../definition";
import { BreedRepo } from "../../service/breedRepo";
import { ImageRepo } from "../../service/imageRepo";
import { HANDLERS_ROUTES } from "../../common";

export const imagesLive = HttpApiBuilder.group(dogApi, "Images", (handlers) =>
	handlers
		.handle(HANDLERS_ROUTES.IMAGES.SERVE_STATIC, ({ path }) =>
			E.gen(function* () {
				const imageRepo = yield* ImageRepo;

				// Serve static file from uploads directory
				const buffer = yield* imageRepo.getImage(path.filename);
				return new Uint8Array(buffer);
			}).pipe(E.mapError((e) => String(e)))
		)
		.handle(HANDLERS_ROUTES.IMAGES.GET_RANDOM_IMAGES, ({ urlParams }) =>
			E.gen(function* () {
				const breedRepo = yield* BreedRepo;
				return yield* breedRepo.getRandomImages(urlParams.limit);
			})
		)
);
