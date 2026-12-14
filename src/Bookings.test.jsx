import React from "react";
import { it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import {
  available,
  readBookings,
  saveBookings,
  key,
  validate,
} from "./booking";

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const valid = {
  name: "Li",
  email: "li@example.org",
  phone: "+1 312 555 0123",
  date: "2099-04-03",
  time: "17:00",
  guests: 2,
  occasion: "Birthday",
};
const row = {
  id: "A",
  date: valid.date,
  time: valid.time,
  guests: 2,
  occasion: "Birthday",
};
function start() {
  render(
    <MemoryRouter initialEntries={["/book"]}>
      <App />
    </MemoryRouter>,
  );
}
const change = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (text) => fireEvent.click(screen.getByText(text));
function stepTwo() {
  change("Date", valid.date);
  change("Occasion", "Birthday");
  click("5:00 PM");
  click("Continue →");
}
it("renders the booking heading and prevents empty submissions", () => {
  start();
  expect(screen.getByRole("heading", { name: "Reserve a table" })).toBeTruthy();
  click("Continue →");
  expect(screen.getByText("Choose today or a future date.")).toBeTruthy();
  expect(screen.getByText("Choose an available time.")).toBeTruthy();
  expect(screen.getByText("Choose an occasion or Just dining.")).toBeTruthy();
  expect(readBookings()).toEqual([]);
});
it.each([
  ["guests", "0"],
  ["guests", "11"],
  ["guests", "1.5"],
  ["date", "2001-03-03"],
  ["name", "  "],
  ["email", "invalid"],
  ["phone", "123"],
  ["occasion", "invalid"],
  ["time", "13:30"],
])("rejects invalid %s (%s)", (field, value) => {
  expect(
    validate({ ...valid, [field]: value }, ["17:00"], "2026-12-01")[field],
  ).toBeTruthy();
});
it("removes past slots and occupied slots", () => {
  expect(
    available(row.date, [{ ...row, time: "20:30" }], {
      date: row.date,
      time: "20:00",
    }),
  ).toEqual(["21:00"]);
});
it("clears the time when the date changes", () => {
  start();
  change("Date", valid.date);
  click("5:00 PM");
  change("Date", "2099-04-04");
  expect(screen.getByLabelText("5:00 PM").checked).toBe(false);
});
it("writes bookings as JSON", () => {
  saveBookings([row]);
  expect(JSON.parse(localStorage.getItem(key))).toEqual([row]);
});
it("reads existing bookings", () => {
  localStorage.setItem(key, JSON.stringify([row]));
  expect(readBookings()).toEqual([row]);
});
it("preserves damaged storage and displays a warning", () => {
  localStorage.setItem(key, "broken");
  start();
  expect(screen.getByRole("alert").textContent).toContain("Cannot access");
  expect(localStorage.getItem(key)).toBe("broken");
});
it("validates contacts, appends the booking, confirms, and cancels", () => {
  saveBookings([{ ...row, time: "19:30" }]);
  start();
  stepTwo();
  click("Confirm reservation");
  expect(screen.getByText("Enter your name.")).toBeTruthy();
  expect(readBookings()).toHaveLength(1);
  change("Full name", valid.name);
  change("Email address", valid.email);
  change("Phone number", valid.phone);
  click("Confirm reservation");
  expect(screen.getByText("Reservation confirmed")).toBeTruthy();
  expect(readBookings()).toHaveLength(2);
  expect(localStorage.getItem(key)).not.toContain(valid.email);
  click("View my bookings");
  fireEvent.click(screen.getAllByText("Cancel")[0]);
  click("Confirm cancellation");
  expect(readBookings()).toHaveLength(1);
});
it("rejects a slot taken before confirmation", () => {
  start();
  stepTwo();
  saveBookings([row]);
  change("Full name", valid.name);
  change("Email address", valid.email);
  change("Phone number", valid.phone);
  click("Confirm reservation");
  expect(screen.getByRole("alert").textContent).toContain(
    "no longer available",
  );
  expect(readBookings()).toEqual([row]);
});
