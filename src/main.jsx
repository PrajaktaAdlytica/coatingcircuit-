import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/instrument-sans";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/ibm-plex-mono/400.css";
import { App } from "./Site.jsx";
import "./styles.css";
import "./cinema.css";
import "./visuals.css";
import "./camera.css";
import "./site.css";
import "./entry.css";

createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);
