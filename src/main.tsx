import { createRoot } from "react-dom/client";
import "./index.css";

import MobileFrame from './components/MobileFrame'
import PairingView from "./pages/PairingView"

createRoot(document.getElementById("root")!).render(
  <MobileFrame>
	<PairingView />
  </MobileFrame>
);
