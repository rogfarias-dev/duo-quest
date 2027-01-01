import type { ReactNode } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router";
import { AppProvider } from "./contexts/AppProvider";
import { useApp } from "./hooks/useApp";
import { MobileFrame } from "./components/MobileFrame";
import { AppLayout } from "./components/AppLayout";
import { PairingView } from "./pages/PairingView";
import { MissionsView } from "./pages/MissionsView";
import RewardsView from "./pages/RewardsView";
import ProfileView from "./pages/ProfileView";
import SettingsView from "./pages/SettingsView";
import { MotionProvider } from "./components/MotionProvider";
import { InstallPwaSheet } from "./components/InstallPwaSheet";

function ProfileRequired() {
  const { profile, isPaired } = useApp();
  return profile && isPaired ? <Outlet /> : <Navigate to="/comecar" replace />;
}

function Home() {
  const { profile, isPaired } = useApp();
  return profile && isPaired ? <Navigate to="/missoes" replace /> : <PairingView startAtProfile />;
}

/** Segura as rotas até sabermos quem está usando o app. */
function AccountGate({ children }: { children: ReactNode }) {
  const { loading, loadFailed, refreshAccount } = useApp();
  if (!loading) return children;

  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-4 px-6 text-center text-texto-suave">
      {loadFailed ? (
        <>
          <p role="alert">Não foi possível conectar. Verifique sua internet.</p>
          <button
            type="button"
            onClick={() => void refreshAccount().catch(() => {})}
            className="font-titulo min-h-[44px] rounded-xl bg-rosa px-6 font-bold text-painel uppercase"
          >
            Tentar de novo
          </button>
        </>
      ) : (
        <p role="status">Carregando…</p>
      )}
    </main>
  );
}

const App = () => {
  return (
    <AppProvider>
      <MotionProvider>
        <MobileFrame>
          <AccountGate>
          <Routes>
            <Route path="/" element={<Home />} />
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
          </AccountGate>
          <InstallPwaSheet />
        </MobileFrame>
      </MotionProvider>
    </AppProvider>
  );
};

export default App;
