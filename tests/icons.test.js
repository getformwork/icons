import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { DOMParser } from "@xmldom/xmldom";

const iconsDirectory = join(
	dirname(fileURLToPath(import.meta.url)),
	"../icons",
);

for (const icon of await readdir(iconsDirectory)) {
	if (!icon.endsWith(".svg")) {
		continue;
	}

	const errors = [];

	const document = new DOMParser({
		onError: (level, msg) => {
			errors.push({ level, msg });
		},
	}).parseFromString(
		await readFile(join(iconsDirectory, icon), "utf-8"),
		"image/svg+xml",
	);

	describe(`Icon ${icon}`, () => {
		const svg = document.documentElement;

		test("is an SVG", () => {
			assert.equal(errors.length, 0);
			assert.equal(svg.tagName, "svg");
		});

		test("has no xmlns attribute", () => {
			assert.equal(svg.hasAttribute("xmlns"), false);
		});

		test("has .icon class", () => {
			assert.equal(svg.getAttribute("class"), "icon");
		});

		test("has correct size (16x16)", () => {
			assert.equal(svg.getAttribute("width"), "16");
			assert.equal(svg.getAttribute("height"), "16");
		});

		test("has correct viewBox", () => {
			assert.equal(svg.getAttribute("viewBox"), "0 0 16 16");
		});

		test("has currentColor fill", () => {
			assert.equal(svg.getAttribute("fill"), "currentColor");
		});

		test("has no clipPath elements", () => {
			const clipPaths = svg.getElementsByTagName("clipPath");
			assert.equal(clipPaths.length, 0);
		});

		test("has no id attributes", () => {
			const tags = [svg, ...svg.getElementsByTagName("*")];
			for (const tag of tags) {
				assert.equal(tag.hasAttribute("id"), false);
			}
		});
	});
}
