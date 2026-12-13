import { createRoot } from "react-dom/client";
import "./index.css";

import MobileFrame from './components/MobileFrame'
import LoginView from "./pages/LoginView"

createRoot(document.getElementById("root")!).render(
  <MobileFrame>
	<LoginView />
  </MobileFrame>
);
