import { createRoot } from "react-dom/client";
import "./index.css";

import MobileFrame from './components/MobileFrame'
import PairingView from "./pages/PairingView"
// import LoginView from "./pages/LoginView"

createRoot(document.getElementById("root")!).render(
  <MobileFrame>
	<PairingView />
  </MobileFrame>
);
