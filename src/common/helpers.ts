export const chunkArray = <T>(array: T[], size: number): T[][] => {
	const chunks: T[][] = [];
	for (let i = 0; i < array.length; i += size) {
		chunks.push(array.slice(i, i + size));
	}
	return chunks;
};

export const calculateTotalPages = (total: number, limit: number): number => {
	return Math.ceil(total / limit);
};

export const toSnakeCase = (str: string): string => {
	return str
		.replace(/([a-z])([A-Z])/g, "$1_$2")
		.replace(/[\s-]+/g, "_")
		.toLowerCase()
		.replace(/_+/g, "_")
		.replace(/^_|_$/g, "");
};

export const getMimeType = (filename: string): string => {
	const ext = filename.substring(filename.lastIndexOf(".")).toLowerCase();
	const mimeTypes: Record<string, string> = {
		".jpg": "image/jpeg",
		".jpeg": "image/jpeg",
		".png": "image/png",
		".gif": "image/gif",
		".webp": "image/webp",
		".svg": "image/svg+xml",
	};
	return mimeTypes[ext] || "application/octet-stream";
};
