import { Navigate, Outlet, Route, Routes } from "react-router";
import { AppProvider } from "./contexts/AppProvider";
import { useApp } from "./hooks/useApp";
import { MobileFrame } from "./components/MobileFrame";
import { AppLayout } from "./components/AppLayout";
import { LoginView } from "./pages/LoginView";
import { PairingView } from "./pages/PairingView";
import { MissionsView } from "./pages/MissionsView";
import RewardsView from "./pages/RewardsView";
import ProfileView from "./pages/ProfileView";
import SettingsView from "./pages/SettingsView";

function ProfileRequired() {
  const { profile, isPaired } = useApp();
  return profile && isPaired ? <Outlet /> : <Navigate to="/comecar" replace />;
}

const App = () => {
  return (
    <AppProvider>
      <MobileFrame>
        <Routes>
          <Route path="/" element={<LoginView />} />
          <Route path="/comecar" element={<PairingView />} />

          <Route element={<ProfileRequired />}>
            <Route element={<AppLayout />}>
              <Route path="/missoes" element={<MissionsView />} />
              <Route path="/recompensas" element={<RewardsView />} />
              <Route path="/loja" element={<Navigate to="/recompensas" replace />} />
              <Route path="/perfil" element={<ProfileView />} />
              <Route path="/ajustes" element={<SettingsView />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MobileFrame>
    </AppProvider>
  );
};

export default App;
