import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from "@effect/platform";
import { Schema as S } from "effect";
import { Breed } from "../schema/breed";
import { DEFAULT_PAGE, DEFAULT_LIMIT, HANDLERS_ROUTES } from "../common";

const breedIdParam = HttpApiSchema.param("id", S.NumberFromString);

const BreedsQuery = S.Struct({
	page: S.NumberFromString.pipe(S.optionalWith({ default: () => DEFAULT_PAGE })),
	limit: S.NumberFromString.pipe(S.optionalWith({ default: () => DEFAULT_LIMIT })),
});

const PaginatedBreeds = S.Struct({
	data: S.Array(Breed),
	pagination: S.Struct({
		page: S.Number,
		limit: S.Number,
		total: S.Number,
		totalPages: S.Number,
	}),
});

const ImportResponse = S.Struct({
	deleted: S.Number,
	imported: S.Number,
	message: S.String,
});

export const groupBreeds = HttpApiGroup.make("Breeds")
	.add(HttpApiEndpoint.get(HANDLERS_ROUTES.BREEDS)`/breeds`.setUrlParams(BreedsQuery).addSuccess(PaginatedBreeds))
	.add(
		HttpApiEndpoint.get(HANDLERS_ROUTES.BREED_BY_ID)`/breeds/${breedIdParam}`.addSuccess(Breed).addError(S.String, {
			status: 404,
		})
	)
	.add(
		HttpApiEndpoint.post(HANDLERS_ROUTES.IMPORT_BREEDS)`/breeds/import`.addSuccess(ImportResponse).addError(S.String, {
			status: 500,
		})
	);

export const dogApi = HttpApi.make("Dog Api").add(groupBreeds);
