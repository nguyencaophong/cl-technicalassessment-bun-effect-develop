import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from "@effect/platform";
import { Schema as S } from "effect";
import { Breed, Image } from "../schema/breed";
import { DEFAULT_PAGE, DEFAULT_LIMIT, HANDLERS_ROUTES } from "../common";

export const breedIdParam = HttpApiSchema.param("id", S.NumberFromString);
export const filenameParam = HttpApiSchema.param("filename", S.String);
export const imageIdParam = HttpApiSchema.param("id", S.String);

const SortOrderSchema = S.Literal("asc", "desc");
const SortFieldSchema = S.Literal("id", "name", "breed_group");

export const BreedsQuery = S.Struct({
	page: S.NumberFromString.pipe(S.optionalWith({ default: () => DEFAULT_PAGE })),
	limit: S.NumberFromString.pipe(S.optionalWith({ default: () => DEFAULT_LIMIT })),

	name: S.optional(S.String),
	breed_group: S.optional(S.String),
	origin: S.optional(S.String),
	temperament: S.optional(S.String),

	sort: S.optional(SortFieldSchema),
	order: S.optional(SortOrderSchema),
});

export const PaginatedBreeds = S.Struct({
	data: S.Array(Breed),
	pagination: S.Struct({
		page: S.Number,
		limit: S.Number,
		total: S.Number,
		totalPages: S.Number,
	}),
	filters: S.optional(
		S.Struct({
			name: S.optional(S.String),
			breed_group: S.optional(S.String),
			origin: S.optional(S.String),
			temperament: S.optional(S.String),
			sort: S.optional(S.String),
			order: S.optional(S.String),
		})
	),
});

export const ImportResponse = S.Struct({
	deleted: S.Number,
	imported: S.Number,
	message: S.String,
});

const RandomImagesQuery = S.Struct({
	limit: S.NumberFromString.pipe(S.optionalWith({ default: () => 20 })),
});

export const groupBreeds = HttpApiGroup.make("Breeds")
	.add(
		HttpApiEndpoint.get(HANDLERS_ROUTES.BREEDS.LIST)`/breeds`
			.setUrlParams(BreedsQuery)
			.addSuccess(PaginatedBreeds)
			.addError(S.String, { status: 400 })
	)
	.add(
		HttpApiEndpoint.get(HANDLERS_ROUTES.BREEDS.BY_ID)`/breeds/${breedIdParam}`.addSuccess(Breed).addError(S.String, {
			status: 404,
		})
	)
	.add(
		HttpApiEndpoint.post(HANDLERS_ROUTES.BREEDS.IMPORT)`/breeds/import`.addSuccess(ImportResponse).addError(S.String, {
			status: 500,
		})
	)
	.add(
		HttpApiEndpoint.post(HANDLERS_ROUTES.BREEDS.UPLOAD_IMAGE)`/breeds/${breedIdParam}/image`
			.addSuccess(Image)
			.addError(S.String, { status: 400 })
	)
	.add(
		HttpApiEndpoint.del(HANDLERS_ROUTES.BREEDS.DELETE_IMAGE)`/breeds/${breedIdParam}/image`
			.addSuccess(S.Void)
			.addError(S.String, { status: 404 })
	);

export const groupImages = HttpApiGroup.make("Images")
	.add(
		HttpApiEndpoint.get(HANDLERS_ROUTES.IMAGES.BY_ID)`/images/${imageIdParam}/get-by-id`
			.addSuccess(Image)
			.addError(S.String, { status: 404 })
	)
	.add(
		HttpApiEndpoint.get(HANDLERS_ROUTES.IMAGES.SERVE_STATIC)`/images/${filenameParam}`
			.addSuccess(S.Uint8Array)
			.addError(S.String, { status: 404 })
	)
	.add(
		HttpApiEndpoint.get(HANDLERS_ROUTES.IMAGES.GET_RANDOM_IMAGES)`/images/random`
			.setUrlParams(RandomImagesQuery)
			.addSuccess(S.Array(Image))
	);

export const dogApi = HttpApi.make("Dog Api").add(groupBreeds).add(groupImages);
