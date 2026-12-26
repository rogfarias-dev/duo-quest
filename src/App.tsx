import { Navigate, Outlet, Route, Routes } from "react-router";
import { AppProvider } from "./contexts/AppProvider";
import { useApp } from "./hooks/useApp";
import { MobileFrame } from "./components/MobileFrame";
import { AppLayout } from "./components/AppLayout";
import { LoginView } from "./pages/LoginView";
import { PairingView } from "./pages/PairingView";
import { MissionsView } from "./pages/MissionsView";
import ShopView from "./pages/ShopView";
import ProfileView from "./pages/ProfileView";

function ProfileRequired() {
  const { profile } = useApp();
  return profile ? <Outlet /> : <Navigate to="/comecar" replace />;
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
              <Route path="/loja" element={<ShopView />} />
              <Route path="/perfil" element={<ProfileView />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MobileFrame>
    </AppProvider>
  );
};

export default App;
