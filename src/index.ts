import { BunRuntime } from "@effect/platform-bun";
import { Layer } from "effect";
import { app } from "./layering";

Layer.launch(app).pipe(BunRuntime.runMain);
