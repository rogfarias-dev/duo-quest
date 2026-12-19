import { Navigate, Route, Routes } from "react-router";
import { MobileFrame } from "./components/MobileFrame";
import { AppLayout } from "./components/AppLayout";
import { PairingView } from "./pages/PairingView";
import { MissionsView } from "./pages/MissionsView";

const App = () => {
  return (
    <MobileFrame>
      <Routes>
        <Route path="/" element={<PairingView />} />

        <Route element={<AppLayout />}>
          <Route path="/missoes" element={<MissionsView />} />
          <Route path="/loja" element={<MissionsView />} />
          <Route path="/perfil" element={<MissionsView />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MobileFrame>
  );
};

export default App;
