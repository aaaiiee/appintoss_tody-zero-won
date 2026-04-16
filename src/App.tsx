import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./stores/auth-store";
import { IntroScreen } from "./screens/IntroScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { RankingScreen } from "./screens/RankingScreen";
import { RoomListScreen } from "./screens/RoomListScreen";
import { RoomDetailScreen } from "./screens/RoomDetailScreen";
import { RoomCreateScreen } from "./screens/RoomCreateScreen";
import { InviteAcceptScreen } from "./screens/InviteAcceptScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { BottomTabBar } from "./components/BottomTabBar";

const queryClient = new QueryClient();

function AuthenticatedApp() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/home" element={<HomeScreen />} />
        <Route path="/ranking" element={<RankingScreen />} />
        <Route path="/rooms" element={<RoomListScreen />} />
        <Route path="/rooms/new" element={<RoomCreateScreen />} />
        <Route path="/rooms/:id" element={<RoomDetailScreen />} />
        <Route path="/invite/:code" element={<InviteAcceptScreen />} />
        <Route path="/profile" element={<ProfileScreen />} />
        <Route path="*" element={<Navigate to="/home" />} />
      </Routes>
      <BottomTabBar />
    </>
  );
}

function AppRoutes() {
  const token = useAuth((s) => s.token);
  return (
    <BrowserRouter>
      {!token ? (
        <Routes>
          <Route path="*" element={<IntroScreen />} />
        </Routes>
      ) : (
        <AuthenticatedApp />
      )}
    </BrowserRouter>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AppRoutes />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
