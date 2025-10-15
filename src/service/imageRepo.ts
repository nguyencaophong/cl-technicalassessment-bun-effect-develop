import { Effect as E } from "effect";
import * as FileStorage from "../infrastructure/fileStorage";
import { AppError, ERROR_MESSAGES } from "../common";

export class ImageRepo extends E.Service<ImageRepo>()("ImageRepo", {
	effect: E.sync(() => {
		const saveImage = (breedId: string, fileData: Buffer, extension: string) =>
			E.promise(async () => {
				const filename = `${breedId}${extension}`;
				await FileStorage.saveFile(filename, fileData);
				return filename;
			});

		const deleteImage = (filename: string) =>
			E.promise(async () => {
				await FileStorage.deleteFile(filename);
			});

		const getImage = (filename: string) =>
			E.gen(function* () {
				if (!FileStorage.fileExists(filename)) {
					return yield* E.fail(AppError.notFound(ERROR_MESSAGES.IMAGE_NOT_FOUND));
				}
				return yield* E.promise(() => FileStorage.readFileBuffer(filename));
			});

		return {
			saveImage,
			deleteImage,
			getImage,
		};
	}),
}) {}
