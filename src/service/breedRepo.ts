import { Effect as E } from "effect";
import type { Breed } from "../schema/breed";

// Dummy Data, implement a DB Service and then use your DB
const dummyData: Breed[] = [
	{
		id: 1,
		name: "Affenpinscher",
		breed_group: "Toy",
		life_span: "10 - 12 years",
		temperament:
			"Stubborn, Curious, Playful, Adventurous, Active, Fun-loving",
		origin: "Germany, France",
		weight: {
			imperial: "6 - 13",
			metric: "3 - 6",
		},
		height: {
			imperial: "9 - 11",
			metric: "23 - 28",
		},
		bred_for: "Small rodent hunting, lapdog",
		image: {
			id: "BJa4kxc4X",
			width: 1600,
			height: 1199,
			url: new URL("https://cdn2.thedogapi.com/images/BJa4kxc4X.jpg"),
		},
		reference_image_id: "BJa4kxc4X",
	},
];

export class BreedRepo extends E.Service<BreedRepo>()("BreedRepo", {
	effect: E.gen(function* () {
		// yield db service here
		// const db = yield* DatabaseService;

		const getAllBreeds = E.gen(function* () {
			// query db here

			// Dummy data, fix me
			return dummyData;
		});

		const getBreedById = (id: number) =>
			E.gen(function* () {
				// Connect to database here

				// Dummy data, fix me
				return dummyData[0];
			});

		return {
			getAllBreeds,
			getBreedById,
		};
	}),
}) {}
