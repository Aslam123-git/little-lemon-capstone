import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "@fontsource/markazi-text/latin-500.css";
import "@fontsource/karla/latin-400.css";
import "@fontsource/karla/latin-700.css";
import "./style.css";
import App from "./App";
createRoot(document.getElementById("root")).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
