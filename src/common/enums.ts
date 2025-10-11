export enum SortOrder {
	ASC = "asc",
	DESC = "desc",
}

export enum BreedSortField {
	ID = "id",
	NAME = "name",
	BREED_GROUP = "breed_group",
}

export enum HANDLERS_ROUTES {
	BREEDS = "/breeds",
	BREED_BY_ID = "/breeds/:id",
	IMPORT_BREEDS = "/breeds/import",
}
