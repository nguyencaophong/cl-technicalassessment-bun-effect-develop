import { mkdir, writeFile, unlink, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { UPLOAD_DIR } from "../common";

export const ensureUploadDir = async (): Promise<void> => {
	if (!existsSync(UPLOAD_DIR)) {
		await mkdir(UPLOAD_DIR, { recursive: true });
	}
};

export const saveFile = async (filename: string, data: Buffer): Promise<string> => {
	await ensureUploadDir();
	const filepath = join(UPLOAD_DIR, filename);
	await writeFile(filepath, data);
	return filepath;
};

export const deleteFile = async (filename: string): Promise<void> => {
	const filepath = join(UPLOAD_DIR, filename);
	if (existsSync(filepath)) {
		await unlink(filepath);
	}
};

export const readFileBuffer = async (filename: string): Promise<Buffer> => {
	const filepath = join(UPLOAD_DIR, filename);
	return await readFile(filepath);
};

export const fileExists = (filename: string): boolean => {
	const filepath = join(UPLOAD_DIR, filename);
	return existsSync(filepath);
};
