export const key = "little-lemon.bookings.v1";
export const occasions = [
  "Just dining",
  "Birthday",
  "Anniversary",
  "Business dinner",
];
export const clock = (time) =>
  Number(time.slice(0, 2)) - 12 + time.slice(2) + " PM";
export const dayLabel = (date) =>
  new Date(date + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

// Use restaurant time even when the diner is in a different time zone.
export function chicagoNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts();
  const { year, month, day, hour, minute } = Object.fromEntries(
    parts.map((p) => [p.type, p.value]),
  );
  return { date: [year, month, day].join("-"), time: hour + ":" + minute };
}
export function available(date, records, now = chicagoNow()) {
  if (!date || date < now.date) return [];
  return [
    "17:00",
    "17:30",
    "18:00",
    "18:30",
    "19:00",
    "19:30",
    "20:00",
    "20:30",
    "21:00",
  ].filter(
    (time) =>
      (date > now.date || time > now.time) &&
      !records.some((row) => row.date === date && row.time === time),
  );
}
export function validate(data, times, today = chicagoNow().date) {
  const errors = {};
  if (!data.date || data.date < today)
    errors.date = "Choose today or a future date.";
  if (!times.includes(data.time)) errors.time = "Choose an available time.";
  if (
    !Number.isInteger(Number(data.guests)) ||
    data.guests < 1 ||
    data.guests > 10
  )
    errors.guests = "Enter a whole number from 1 to 10.";
  if (!occasions.includes(data.occasion))
    errors.occasion = "Choose an occasion or Just dining.";
  if (!data.name.trim()) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
    errors.email = "Enter an email such as alex@example.com.";
  if (
    !/^\+?[\d ()-]+$/.test(data.phone) ||
    !/^\d{7,15}$/.test(data.phone.replace(/\D/g, ""))
  )
    errors.phone = "Enter a phone number with 7 to 15 digits.";
  return errors;
}
export function readBookings() {
  const rows = JSON.parse(localStorage.getItem(key) ?? "[]");
  if (
    !Array.isArray(rows) ||
    !rows.every(
      (r) =>
        typeof r?.id === "string" &&
        typeof r.date === "string" &&
        typeof r.time === "string" &&
        Number.isInteger(r.guests) &&
        typeof r.occasion === "string",
    )
  )
    throw Error("Invalid booking data");
  return rows;
}
export function saveBookings(rows) {
  localStorage.setItem(key, JSON.stringify(rows));
}
