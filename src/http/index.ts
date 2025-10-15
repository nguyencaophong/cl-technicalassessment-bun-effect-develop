import { HttpApiBuilder, HttpApiSwagger, HttpServer } from "@effect/platform";
import { BunHttpServer } from "@effect/platform-bun";
import { Layer } from "effect";

import { breedsLive } from "./controller/breeds";
import { imagesLive } from "./controller/images";
import { dogApi } from "./definition";
import { errorMiddlewareFn } from "./errorHandler";

const serverLive = BunHttpServer.layer({ port: 3000 });
const dogApiLive = HttpApiBuilder.api(dogApi).pipe(Layer.provide(breedsLive), Layer.provide(imagesLive));

// Create middleware layer to catch schema validation errors
const errorMiddlewareLayer = HttpApiBuilder.middleware(errorMiddlewareFn);

export const dogServerLive = HttpApiBuilder.serve().pipe(
	// Add Swagger UI (auto-generated docs)
	Layer.provide(HttpApiSwagger.layer()),
	// Provide API implementation
	Layer.provide(dogApiLive),
	// Apply global error middleware to catch schema validation errors
	Layer.provide(errorMiddlewareLayer),
	// Log server address on startup
	HttpServer.withLogAddress,
	// Provide actual HTTP server (Bun)
	Layer.provide(serverLive)
);
