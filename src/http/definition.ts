import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from "@effect/platform";
import { Schema as S } from "effect";
import { Breed } from "../schema/breed";

const breedIdParam = HttpApiSchema.param("id", S.NumberFromString);
const ImportResponse = S.Struct({
	deleted: S.Number,
	imported: S.Number,
	message: S.String,
});

export const groupBreeds = HttpApiGroup.make("Breeds")
	.add(HttpApiEndpoint.get("breeds")`/breeds`.addSuccess(S.Array(Breed)))
	.add(
		HttpApiEndpoint.get("single-breed")`/breeds/${breedIdParam}`.addSuccess(Breed).addError(S.String, {
			status: 404,
		})
	)
	.add(
		HttpApiEndpoint.post("import-breeds")`/breeds/import`.addSuccess(ImportResponse).addError(S.String, {
			status: 500,
		})
	);

export const dogApi = HttpApi.make("Dog Api").add(groupBreeds);
