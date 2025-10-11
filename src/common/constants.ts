export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 25;
export const MAX_LIMIT = 100;

export const BATCH_SIZE = 20;

export const HTTP_STATUS = {
	OK: 200,
	CREATED: 201,
	BAD_REQUEST: 400,
	NOT_FOUND: 404,
	INTERNAL_SERVER_ERROR: 500,
} as const;

export const ERROR_MESSAGES = {
	BREED_NOT_FOUND: (id: number) => `Breed with id ${id} not found`,
	FETCH_FAILED: "Failed to fetch breeds from TheDogAPI",
	IMPORT_FAILED: "Failed to import breeds",
	DATABASE_ERROR: "Database operation failed",
} as const;
