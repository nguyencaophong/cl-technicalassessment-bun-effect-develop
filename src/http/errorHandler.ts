import { HttpServerResponse, HttpApp } from "@effect/platform";
import { Effect as E } from "effect";
import { AppError } from "../common";

/**
 * Format schema validation errors to match custom error format
 */
const formatSchemaValidationError = (error: unknown) => {
	// Check if it's HttpApiDecodeError from schema validation
	if (
		error &&
		typeof error === "object" &&
		"_tag" in error &&
		error._tag === "HttpApiDecodeError" &&
		"issues" in error &&
		Array.isArray(error.issues)
	) {
		const firstIssue = error.issues[0];
		const path = firstIssue && Array.isArray(firstIssue.path) ? firstIssue.path.join(".") : "parameter";
		const issueMessage = firstIssue && typeof firstIssue.message === "string" ? firstIssue.message : "Invalid value";

		return {
			code: "VALIDATION_ERROR",
			message: `Invalid ${path}: ${issueMessage}`,
		};
	}
	return null;
};

/**
 * Handler for application errors within handlers
 * Wraps Effect to convert errors to HTTP responses
 */
export const handleAppError = <A, Err, R>(
	effect: E.Effect<A, Err, R>
): E.Effect<A | HttpServerResponse.HttpServerResponse, never, R> =>
	effect.pipe(
		E.matchEffect({
			// Success case - return value as-is
			onSuccess: (value) => E.succeed(value),

			// Error case - convert to HttpServerResponse with status code
			onFailure: (error) =>
				E.gen(function* () {
					if (error instanceof AppError) {
						console.error(`[HTTP ${error.statusCode}] ${error.code}: ${error.message}`);

						return yield* HttpServerResponse.json(
							{
								code: error.code,
								message: error.message,
							},
							{ status: error.statusCode }
						);
					}

					console.error("Unexpected error:", error);
					return yield* HttpServerResponse.json(
						{
							code: "INTERNAL_ERROR",
							message: error instanceof Error ? error.message : "Internal Server Error",
						},
						{ status: 500 }
					);
				}).pipe(E.orDie),
		})
	);

/**
 * Global error middleware function to catch schema validation errors
 * Intercepts HttpApiDecodeError and formats them to match custom error format
 */
export const errorMiddlewareFn = (httpApp: HttpApp.Default): HttpApp.Default =>
	E.gen(function* () {
		return yield* httpApp;
	}).pipe(
		E.catchAll((error) =>
			E.gen(function* () {
				// Try to format schema validation error
				const validationError = formatSchemaValidationError(error);
				if (validationError) {
					console.error(`[HTTP 400] VALIDATION_ERROR: ${validationError.message}`);
					return yield* HttpServerResponse.json(validationError, { status: 400 });
				}

				// For other unexpected errors in middleware
				console.error("Unhandled error in middleware:", error);
				return yield* HttpServerResponse.json(
					{
						code: "INTERNAL_ERROR",
						message: "Internal Server Error",
					},
					{ status: 500 }
				);
			})
		),
		E.orDie
	);
