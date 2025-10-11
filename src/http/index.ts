import { HttpApiBuilder, HttpApiSwagger, HttpServer } from "@effect/platform";
import { BunHttpServer } from "@effect/platform-bun";
import { Layer } from "effect";

import { breedsLive } from "./controller/breeds";
import { dogApi } from "./definition";

// Create a server layer with the specified port
const serverLive = BunHttpServer.layer({ port: 3000 });

// Provide the implementation for the API
const dogApiLive = HttpApiBuilder.api(dogApi).pipe(Layer.provide(breedsLive));

export const dogServerLive = HttpApiBuilder.serve().pipe(
	// Provide the Swagger layer so clients can access auto-generated docs
	Layer.provide(HttpApiSwagger.layer()),
	// provide the dog API implementation
	Layer.provide(dogApiLive),
	// log the address on startup
	HttpServer.withLogAddress,
	// provide the actual server implementation
	Layer.provide(serverLive)
);
