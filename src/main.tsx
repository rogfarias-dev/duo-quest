import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import LoginView from "./pages/LoginView"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
	<LoginView />
  </StrictMode>,
);
