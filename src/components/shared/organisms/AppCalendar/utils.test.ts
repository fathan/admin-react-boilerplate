import { describe, expect, it } from "vitest";

import { getHolidaysOn, type AppCalendarHoliday } from "./utils";

const namesOn = (holidays: AppCalendarHoliday[], day: Date) => getHolidaysOn(holidays, day).map((holiday) => holiday.name);

describe("getHolidaysOn", () => {
  it("matches the exact day, whatever its time", () => {
    const holidays = [{ date: new Date(2026, 7, 17, 10, 30), name: "Hari Kemerdekaan" }];

    expect(namesOn(holidays, new Date(2026, 7, 17))).toEqual(["Hari Kemerdekaan"]);
    expect(namesOn(holidays, new Date(2026, 7, 18))).toEqual([]);
    expect(namesOn(holidays, new Date(2027, 7, 17))).toEqual([]);
  });

  it("covers every day from date to endDate", () => {
    const holidays = [{ date: new Date(2026, 2, 30), endDate: new Date(2026, 3, 2), name: "Cuti bersama" }];

    expect(namesOn(holidays, new Date(2026, 2, 29))).toEqual([]);
    expect(namesOn(holidays, new Date(2026, 2, 30))).toEqual(["Cuti bersama"]);
    expect(namesOn(holidays, new Date(2026, 3, 2))).toEqual(["Cuti bersama"]);
    expect(namesOn(holidays, new Date(2026, 3, 3))).toEqual([]);
  });

  it("repeats a yearly holiday in other years", () => {
    const holidays = [{ date: new Date(2020, 11, 25), name: "Natal", isYearly: true }];

    expect(namesOn(holidays, new Date(2031, 11, 25))).toEqual(["Natal"]);
    expect(namesOn(holidays, new Date(2031, 11, 26))).toEqual([]);
  });

  it("repeats a yearly range that crosses new year", () => {
    const holidays = [{ date: new Date(2020, 11, 30), endDate: new Date(2021, 0, 2), name: "Libur akhir tahun", isYearly: true }];

    expect(namesOn(holidays, new Date(2026, 11, 31))).toEqual(["Libur akhir tahun"]);
    expect(namesOn(holidays, new Date(2027, 0, 2))).toEqual(["Libur akhir tahun"]);
    expect(namesOn(holidays, new Date(2027, 0, 3))).toEqual([]);
  });
});
