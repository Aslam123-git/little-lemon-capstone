import React, { useState, useEffect } from "react";
import {
  Link,
  NavLink,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";
import { Home, Menu, Story } from "./Menu";
import { Bookings, Records } from "./Bookings";
function Brand() {
  return (
    <Link className="brand" to="/">
      <img src="./lemon.svg" alt="" />
      Little Lemon
    </Link>
  );
}
export default function App() {
  const [open, set] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    set(false);
    document.getElementById("content").focus();
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content").focus();
        }}
      >
        Skip to content
      </a>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") set(false);
        }}
      >
        <div className="wrap bar">
          <Brand />
          <nav
            id="links"
            className={open ? "open" : ""}
            aria-label="Main"
            onClick={() => set(false)}
          >
            <NavLink to="/">Home</NavLink>
            <NavLink to="/menu">Menu</NavLink>
            <NavLink to="/story">Our story</NavLink>
            <NavLink to="/bookings">My bookings</NavLink>
          </nav>
          <Link className="btn dark" to="/book" onClick={() => set(false)}>
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M7 2v6m10-6v6M3 11h18" />
            </svg>
            Reserve a table
          </Link>
          <button
            className="toggle"
            aria-label="Toggle menu"
            aria-expanded={open}
            aria-controls="links"
            onClick={() => set(!open)}
          >
            {open ? "×" : "☰"}
          </button>
        </div>
      </header>
      <main tabIndex="-1" id="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/story" element={<Story />} />
          <Route path="/book" element={<Bookings />} />
          <Route path="/confirmed/:id" element={<Records />} />
          <Route path="/bookings" element={<Records />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </main>
      <footer>
        <div className="wrap line">
          <Brand />
          <span>Chicago, IL · Dinner daily, 5–9 PM</span>
          <Link to="/bookings">My bookings</Link>
        </div>
      </footer>
    </>
  );
}
