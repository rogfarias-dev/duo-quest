import { Navigate, Route, Routes } from "react-router";
import { MobileFrame } from "./components/MobileFrame";
import { AppLayout } from "./components/AppLayout";
import { LoginView } from "./pages/LoginView";
import { PairingView } from "./pages/PairingView";
import { MissionsView } from "./pages/MissionsView";
import ShopView from "./pages/ShopView";
import ProfileView from "./pages/ProfileView";

const App = () => {
  return (
    <MobileFrame>
      <Routes>
        <Route path="/" element={<LoginView />} />
        <Route path="/comecar" element={<PairingView />} />

        <Route element={<AppLayout />}>
          <Route path="/missoes" element={<MissionsView />} />
          <Route path="/loja" element={<ShopView />} />
          <Route path="/perfil" element={<ProfileView />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MobileFrame>
  );
};

export default App;
