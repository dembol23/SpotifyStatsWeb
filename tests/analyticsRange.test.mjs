import test from "node:test";
import assert from "node:assert/strict";
import { dayCount, clampRange, isValidRange, resolveDateRange, toIndexRange } from "../src/utils/analyticsRange.ts";

const bounds = { from: "2020-06-01", to: "2024-08-31" };

test("presets end at the last imported day", () => {
    for (const [period, from] of Object.entries({
        week: "2024-08-25", month: "2024-08-02", halfYear: "2024-03-01",
        year: "2023-09-01", all: "2020-06-01",
    })) {
        assert.deepEqual(resolveDateRange(period, bounds), { from, to: bounds.to });
    }
});

test("short imports limit the preset", () => {
    const short = { from: "2024-08-30", to: bounds.to };
    assert.deepEqual(resolveDateRange("week", short), short);
});

test("invalid or reversed selections are rejected", () => {
    for (const from of ["", "2019-12-31", "2024-02-31", "2024-05-04"]) {
        assert.equal(isValidRange({ from, to: "2024-05-03" }, bounds), false);
    }
    assert.throws(() => resolveDateRange({ ...bounds, to: "2025-01-01" }, bounds), RangeError);
});

test("includes both endpoints and leap day", () => {
    assert.equal(dayCount({ from: "2024-02-28", to: "2024-03-01" }), 3);
    const day = { from: bounds.to, to: bounds.to };
    assert.equal(dayCount(resolveDateRange(day, bounds)), 1);
});

test("end is exclusive local midnight on the next day, even across DST", () => {
    for (const [month, day] of [[2, 29], [9, 25]]) {
        const date = '2026-' + (month === 2 ? '03-29' : '10-25');
        assert.deepEqual(toIndexRange({ from: date, to: date }), {
            from: new Date(2026, month, day).toISOString(),
            to: new Date(2026, month, day + 1).toISOString(),
        });
    }
});

test("a range is cut to the days that a service covers", () => {
    const bounds = { from: "2024-01-01", to: "2024-06-30" };
    assert.deepEqual(clampRange({ from: "2023-05-01", to: "2024-02-01" }, bounds), { from: "2024-01-01", to: "2024-02-01" });
    assert.equal(clampRange({ from: "2023-01-01", to: "2023-02-01" }, bounds), null);
    assert.equal(clampRange({ from: "nonsense", to: "2024-02-01" }, bounds), null);
});
