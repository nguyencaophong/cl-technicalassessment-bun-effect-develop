import { Schema as S } from "effect";

const Unit = S.Struct({
	imperial: S.String,
	metric: S.String,
});
type Unit = S.Schema.Type<typeof Unit>;

export const Image = S.Struct({
	id: S.String,
	width: S.Int,
	height: S.Int,
	url: S.String,
});
export type Image = S.Schema.Type<typeof Image>;
export const Breed = S.Struct({
	weight: Unit,
	height: Unit,
	id: S.Int,
	name: S.String,
	bred_for: S.String,
	breed_group: S.String,
	life_span: S.String,
	temperament: S.String,
	origin: S.String,
	reference_image_id: S.String,
	image: S.NullOr(Image),
});
export type Breed = S.Schema.Type<typeof Breed>;
