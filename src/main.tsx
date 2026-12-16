import { createRoot } from "react-dom/client";
import "./index.css";

import MobileFrame from './components/MobileFrame'
//import App from './App'
// import PairingView from "./pages/PairingView"
// import LoginView from "./pages/LoginView"
import MissionsView from './pages/MissionsView'

createRoot(document.getElementById("root")!).render(
  <MobileFrame>
	<MissionsView />
  </MobileFrame>
);
