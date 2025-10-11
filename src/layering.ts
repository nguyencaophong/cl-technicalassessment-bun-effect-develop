import { Layer } from "effect";
import { BreedRepo } from "./service/breedRepo";
import { DogApiClient } from "./service/dogApiClient";
import { ImageRepo } from "./service/imageRepo";
import { dogServerLive } from "./http";
import { MongoDBServiceLive } from "./infrastructure/mongodb";

// Effect Layers might have other layers as dependencies
// To make it work, these layers need to provided in the right order
// We start with Level0 layers - those do not depend on other layers
// Level1 layers depend on Level0 layers
// Level2 layers depend on Level1 layers
// and so on
//
// This is to ensure that all layers are provided in the right order
// and that all layers are provided

const l0Layer = Layer.mergeAll(MongoDBServiceLive);

const l1Layer = Layer.mergeAll(BreedRepo.Default, DogApiClient.Default, ImageRepo.Default);

export const app = dogServerLive.pipe(Layer.provide(l1Layer), Layer.provide(l0Layer));
