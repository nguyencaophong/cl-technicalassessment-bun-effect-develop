export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 25;
export const MAX_LIMIT = 100;

export const BATCH_SIZE = 20;

export const UPLOAD_DIR = "./uploads";
export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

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
	IMAGE_NOT_FOUND: "Image not found",
	INVALID_FILE_TYPE: "Invalid file type. Only JPG, PNG, WEBP allowed",
	FILE_TOO_LARGE: "File too large. Max 5MB",
	NO_FILE_UPLOADED: "No file uploaded",
	INVALID_FILE_UPLOAD: "Invalid file upload",
} as const;

export const HANDLERS_ROUTES = {
	BREEDS: {
		LIST: "breeds",
		BY_ID: "single-breed",
		IMPORT: "import-breeds",
		UPLOAD_IMAGE: "upload-image",
		DELETE_IMAGE: "delete-image",
		GET_IMAGE: "image-by-id",
	},
	IMAGES: {
		SERVE_STATIC: "serve-static-image",
		GET_RANDOM_IMAGES: "get-random-images",
	},
} as const;
