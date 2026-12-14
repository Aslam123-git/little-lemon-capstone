import React, { useEffect, useReducer, useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  available,
  chicagoNow,
  clock,
  dayLabel,
  occasions,
  readBookings,
  saveBookings,
  validate,
} from "./booking";

const storageError =
  "Cannot access saved bookings. Allow site storage or restore the saved data, then refresh.";
function useBookings() {
  const [data, set] = useState({ rows: [], error: "" });
  useEffect(() => {
    function reload() {
      try {
        set({ rows: readBookings(), error: "" });
      } catch {
        set({ rows: [], error: storageError });
      }
    }
    reload();
    window.addEventListener("storage", reload);
    return () => window.removeEventListener("storage", reload);
  }, []);
  return [data, set];
}
const initial = {
  date: "",
  time: "",
  guests: 2,
  occasion: "",
  name: "",
  email: "",
  phone: "",
  notes: "",
};
function reducer(data, { field, value }) {
  // A time chosen for a different day is no longer valid.
  return { ...data, [field]: value, ...(field === "date" ? { time: "" } : {}) };
}

export function Bookings() {
  const [data, dispatch] = useReducer(reducer, initial);
  const [{ rows, error }, setRows] = useBookings();
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const now = chicagoNow();
  const times = available(data.date, rows, now);
  function confirm() {
    try {
      const latest = readBookings();
      if (!available(data.date, latest).includes(data.time)) {
        setRows({ rows: latest, error: "" });
        dispatch({ field: "time", value: "" });
        setMessage(
          "That time is no longer available. Please choose another slot.",
        );
        setStep(1);
        return;
      }
      // This demo retains only seating details on the current device.
      const { date, time, guests, occasion } = data;
      const id = Date.now().toString(36).toUpperCase();
      saveBookings([
        ...latest,
        { id, date, time, guests: Number(guests), occasion },
      ]);
      navigate("/confirmed/" + id, { replace: true });
    } catch {
      setMessage(storageError);
    }
  }
  return (
    <div className="wrap booking">
      <aside>
        <img src="./story.webp" alt="Mediterranean terrace at sunset" />
        <div>
          <h2>Little Lemon</h2>Chicago, Illinois
          <p>
            Dinner daily
            <br />5 PM – 9 PM · Chicago time
          </p>
          <small>
            Demo only. Your table details stay in this browser. Use sample
            contact information.
          </small>
        </div>
      </aside>
      <section>
        <div className="eyebrow">Step {step} of 2</div>
        <h1>{step === 1 ? "Reserve a table" : "Your details"}</h1>
        <small className="compactNote">
          Chicago time · Demo only. Use sample contact details.
        </small>
        {(message || error) && <p role="alert">{message || error}</p>}
        <BookingForm
          {...{ data, dispatch, step, setStep, times, confirm }}
          today={now.date}
          clear={() => setMessage("")}
        />
      </section>
    </div>
  );
}

export function BookingForm({
  data,
  dispatch,
  step,
  setStep,
  times,
  confirm,
  today,
  clear,
}) {
  const [errors, setErrors] = useState({});
  const form = useRef(null);
  const first = ["date", "guests", "occasion", "time"];
  useEffect(() => {
    form.current.focus();
  }, [step]);
  function props(field) {
    return {
      id: field,
      name: field,
      value: data[field],
      required: field !== "notes",
      "aria-invalid": !!errors[field],
      "aria-describedby": errors[field] ? field + "-error" : undefined,
      onChange: (e) => {
        dispatch({ field, value: e.target.value });
        setErrors((old) => ({
          ...old,
          [field]: "",
          ...(field === "date" ? { time: "" } : {}),
        }));
        clear();
      },
    };
  }
  function error(field) {
    return (
      errors[field] && (
        <small className="error" id={field + "-error"}>
          {errors[field]}
        </small>
      )
    );
  }
  function submit(e) {
    e.preventDefault();
    const issues = validate(data, times, today);
    const invalid = first.find((k) => issues[k]);
    if (step === 1)
      for (const k of Object.keys(issues))
        if (!first.includes(k)) delete issues[k];
    setErrors(issues);
    if (invalid && step === 2) {
      setStep(1);
      return;
    }
    if (Object.keys(issues).length) {
      const field = invalid || Object.keys(issues)[0];
      form.current.querySelector('[name="' + field + '"]')?.focus();
      return;
    }
    if (step === 1) setStep(2);
    else confirm();
  }
  return (
    <form
      ref={form}
      tabIndex="-1"
      noValidate
      onSubmit={submit}
      aria-label="Table reservation"
    >
      {step === 1 ? (
        <>
          <label htmlFor="date">Date</label>
          <input {...props("date")} type="date" min={today} />
          {error("date")}
          <div className="pair">
            <div>
              <label htmlFor="guests">Number of diners</label>
              <input {...props("guests")} type="number" min="1" max="10" />
            </div>
            <div>
              <label htmlFor="occasion">Occasion</label>
              <select {...props("occasion")}>
                <option value="">Choose one</option>
                {occasions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
          </div>
          {error("guests")}
          {error("occasion")}
          <fieldset>
            <legend>Available times</legend>
            {!times.length ? (
              <p role="status">
                {data.date
                  ? "No times available. Try another date."
                  : "Select a date to see dinner times."}
              </p>
            ) : (
              <div className="times">
                {times.map((t) => (
                  <label key={t}>
                    <input
                      type="radio"
                      name="time"
                      value={t}
                      checked={data.time === t}
                      required
                      onChange={props("time").onChange}
                    />
                    <span>{clock(t)}</span>
                  </label>
                ))}
              </div>
            )}
            {error("time")}
          </fieldset>
          <button className="btn">Continue →</button>
        </>
      ) : (
        <>
          <p className="summary">
            {dayLabel(data.date)} · {clock(data.time)} · Party of {data.guests}{" "}
            · {data.occasion}
          </p>
          <label htmlFor="name">Full name</label>
          <input {...props("name")} autoComplete="name" maxLength="90" />
          {error("name")}
          <label htmlFor="email">Email address</label>
          <input {...props("email")} type="email" autoComplete="email" />
          {error("email")}
          <label htmlFor="phone">Phone number</label>
          <input {...props("phone")} type="tel" autoComplete="tel" />
          {error("phone")}
          <label htmlFor="notes">Special requests (optional)</label>
          <textarea {...props("notes")} maxLength="250" />
          <div className="line">
            <button
              type="button"
              className="more"
              onClick={() => {
                setStep(1);
                clear();
              }}
            >
              ← Back
            </button>
            <button className="btn">Confirm reservation</button>
          </div>
        </>
      )}
      {Object.values(errors).some(Boolean) && (
        <p role="alert">Please correct the highlighted fields.</p>
      )}
    </form>
  );
}
export function Records() {
  const { id } = useParams();
  const [{ rows, error }, set] = useBookings();
  const [pending, ask] = useState(null);
  const selected = rows
    .filter((r) => !id || r.id === id)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  function cancel() {
    try {
      const rows = readBookings().filter((row) => row.id !== pending);
      saveBookings(rows);
      set({ rows, error: "" });
      ask(null);
    } catch {
      set({ rows, error: storageError });
    }
  }
  return (
    <section className="wrap section">
      <h1>
        {id
          ? selected.length
            ? "Reservation confirmed"
            : "Reservation unavailable"
          : "My bookings"}
      </h1>
      <p>
        Demo reservations are saved only in this browser. All times are in
        Chicago.
      </p>
      {error && <p role="alert">{error}</p>}
      {selected.length ? (
        <div className="scroll" tabIndex="0">
          <table>
            <caption>{id ? "Reference " + id : "Saved reservations"}</caption>
            <thead>
              <tr>
                {["Date", "Time", "Diners", "Occasion", !id && "Action"]
                  .filter(Boolean)
                  .map((k) => (
                    <th scope="col" key={k}>
                      {k}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {selected.map((r) => (
                <tr key={r.id}>
                  <td>{dayLabel(r.date)}</td>
                  <td>{clock(r.time)}</td>
                  <td>{r.guests}</td>
                  <td>{r.occasion}</td>
                  {!id && (
                    <td>
                      {pending === r.id ? (
                        <>
                          <button onClick={cancel}>Confirm cancellation</button>{" "}
                          <button onClick={() => ask(null)}>Keep</button>
                        </>
                      ) : (
                        <button onClick={() => ask(r.id)}>Cancel</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No matching reservations found.</p>
      )}
      <Link className="btn" to={id ? "/bookings" : "/book"}>
        {id ? "View my bookings" : "Reserve a table"}
      </Link>
    </section>
  );
}
