import { HttpApiBuilder, HttpServerResponse } from "@effect/platform";
import { Effect as E } from "effect";
import { dogApi } from "../definition";
import { BreedRepo } from "../../service/breedRepo";
import { ImageRepo } from "../../service/imageRepo";
import { ERROR_MESSAGES, HANDLERS_ROUTES, getMimeType, AppError } from "../../common";
import { handleAppError } from "../errorHandler";

export const imagesLive = HttpApiBuilder.group(dogApi, "Images", (handlers) =>
	handlers
		.handle(HANDLERS_ROUTES.IMAGES.SERVE_STATIC, ({ path }) =>
			handleAppError(
				E.gen(function* () {
					const imageRepo = yield* ImageRepo;

					// Serve static file from uploads directory with proper Content-Type
					const buffer = yield* imageRepo.getImage(path.filename);
					const contentType = getMimeType(path.filename);
					console.log(contentType);
					return HttpServerResponse.uint8Array(buffer, {
						status: 200,
						headers: {
							"Content-Type": contentType,
							"Content-Disposition": "inline",
							"Cache-Control": "public, max-age=31536000",
						},
					});
				})
			)
		)
		.handle(HANDLERS_ROUTES.IMAGES.GET_RANDOM_IMAGES, ({ urlParams }) =>
			handleAppError(
				E.gen(function* () {
					const breedRepo = yield* BreedRepo;
					return yield* breedRepo.getRandomImages(urlParams.limit);
				})
			)
		)
		.handle(HANDLERS_ROUTES.IMAGES.BY_ID, ({ path }) =>
			handleAppError(
				E.gen(function* () {
					const breedRepo = yield* BreedRepo;
					const image = yield* breedRepo.getImageById(path.id);
					if (!image) {
						return yield* E.fail(AppError.notFound(ERROR_MESSAGES.IMAGE_NOT_FOUND));
					}
					return image;
				})
			)
		)
);
