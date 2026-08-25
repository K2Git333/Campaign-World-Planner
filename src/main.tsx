import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import { SpeedInsights } from "@vercel/speed-insights/react";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <SpeedInsights />
  </>
);
