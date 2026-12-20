import { Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import LearnerHome from "./pages/LearnerHome";
import MentorHome from "./pages/MentorHome";
import { homePath } from "@/lib/api";
import CreatePost from "./pages/CreatePost";
import Profile from "./pages/Profile";
import Sessions from "./pages/Sessions";
import Feedback from "./pages/Feedback";
import SkillVerification from "./pages/SkillVerification";
import Leaderboard from "./pages/Leaderboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

const Private = ({ children }: { children: JSX.Element }) =>
  localStorage.getItem("token") ? children : <Navigate to="/auth" replace />;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/learn" element={<Private><LearnerHome /></Private>} />
          <Route path="/mentor" element={<Private><MentorHome /></Private>} />
          <Route path="/feed" element={<Navigate to={homePath()} replace />} />
          <Route path="/create-post" element={<Private><CreatePost /></Private>} />
          <Route path="/profile" element={<Private><Profile /></Private>} />
          <Route path="/sessions" element={<Private><Sessions /></Private>} />
          <Route path="/feedback" element={<Private><Feedback /></Private>} />
          <Route path="/skills" element={<Private><SkillVerification /></Private>} />
          <Route path="/leaderboard" element={<Private><Leaderboard /></Private>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
