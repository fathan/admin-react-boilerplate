import { expect, it } from "vitest";

import { PROVINCES } from "@/components/shared/organisms/AppIndonesiaMap/provinces";

import orders from "./orders.json";

it("lists every province on the map with the matching code and name", () => {
  expect(orders.map(({ code, name }) => [code, name])).toEqual(PROVINCES.map(({ code, name }) => [code, name]));
});
