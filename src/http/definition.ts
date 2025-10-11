import {
	HttpApi,
	HttpApiEndpoint,
	HttpApiGroup,
	HttpApiSchema,
} from "@effect/platform";
import { Schema as S } from "effect";
import { Breed } from "../schema/breed";

// Define the breed id parameter
const breedIdParam = HttpApiSchema.param("id", S.NumberFromString);

// Define the breeds group
export const groupBreeds = HttpApiGroup.make("Breeds")
	.add(HttpApiEndpoint.get("breeds")`/breeds`.addSuccess(S.Array(Breed)))
	.add(
		HttpApiEndpoint.get("single-breed")`/breeds/${breedIdParam}`
			.addSuccess(Breed)
			.addError(S.String, {
				status: 404,
			})
	);

// add the breeds group to the dog api
export const dogApi = HttpApi.make("Dog Api").add(groupBreeds);
