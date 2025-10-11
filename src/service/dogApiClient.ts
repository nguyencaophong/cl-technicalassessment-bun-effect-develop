import { Effect as E } from "effect";
import { DOG_API_KEY, DOG_API_URL } from "../infrastructure/config";
import type { Breed } from "../schema/breed";
import { ERROR_MESSAGES } from "../common";

export class DogApiClient extends E.Service<DogApiClient>()("DogApiClient", {
	effect: E.sync(() => {
		const fetchBreeds = E.promise(async () => {
			const headers: Record<string, string> = {
				"Content-Type": "application/json",
			};

			if (DOG_API_KEY) {
				headers["x-api-key"] = DOG_API_KEY;
			}

			const response = await fetch(`${DOG_API_URL}/breeds`, {
				headers,
			});
			if (!response.ok) {
				throw new Error(`${ERROR_MESSAGES.FETCH_FAILED}: ${response.status} ${response.statusText}`);
			}

			const data: Breed[] = await response.json();
			return data.map(
				(item: Breed): Breed => ({
					id: item.id,
					name: item.name,
					breed_group: item.breed_group ?? "",
					life_span: item.life_span ?? "",
					temperament: item.temperament ?? "",
					origin: item.origin ?? "",
					bred_for: item.bred_for ?? "",
					reference_image_id: item.reference_image_id ?? "",
					weight: {
						imperial: item.weight?.imperial ?? "",
						metric: item.weight?.metric ?? "",
					},
					height: {
						imperial: item.height?.imperial ?? "",
						metric: item.height?.metric ?? "",
					},
					image: item.image
						? {
								id: item.image.id,
								width: item.image.width,
								height: item.image.height,
								url: new URL(item.image.url),
							}
						: null,
				})
			);
		});

		return { fetchBreeds };
	}),
}) {}
