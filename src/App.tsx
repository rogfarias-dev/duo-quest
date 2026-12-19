import { Route, Routes } from "react-router";
import { MobileFrame } from "./components/MobileFrame";
import { LoginView } from "./pages/LoginView";
import { PairingView } from "./pages/PairingView";
import { MissionsView } from "./pages/MissionsView";

const App = () => {
  return (
    <MobileFrame>
      <Routes>
        <Route path="/" element={<LoginView />} />
        <Route path="/comecar" element={<PairingView />} />

        <Route path="/missoes" element={<MissionsView />} />
      </Routes>
    </MobileFrame>
  );
};

export default App;
