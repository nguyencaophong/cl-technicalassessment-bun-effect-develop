/**
 * Application Error với HTTP status code
 */
export class AppError {
	constructor(
		public readonly statusCode: number,
		public readonly message: string,
		public readonly code: string
	) {}

	static notFound(message: string): AppError {
		return new AppError(404, message, "NOT_FOUND");
	}

	static badRequest(message: string): AppError {
		return new AppError(400, message, "BAD_REQUEST");
	}

	static internalError(message: string, cause?: string): AppError {
		return new AppError(500, cause ? `${message}: ${cause}` : message, "INTERNAL_ERROR");
	}

	toJSON() {
		return {
			statusCode: this.statusCode,
			message: this.message,
			code: this.code,
		};
	}
}
