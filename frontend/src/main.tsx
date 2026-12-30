// The base styles go first, so that each feature can adjust them
import "@fontsource-variable/montserrat";
import "@fontsource-variable/roboto";
import "./shared/styles/base.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
