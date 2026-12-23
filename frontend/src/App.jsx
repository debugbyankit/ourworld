import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import FloatingHearts from "./components/FloatingHearts";
import { useTheme } from "./contexts/ThemeContext";
import { useState } from "react";
import TimeCapsulePage from "./pages/TimeCapsulePage";

// Pages
import LoginPage from "./pages/LoginPage";
import GirlfriendHome from "./pages/GirlfriendHome";
import DiaryPage from "./pages/DiaryPage";
import MemoriesPage from "./pages/MemoriesPage";
import MusicPage from "./pages/MusicPage";
import ChatPage from "./pages/ChatPage";
import BucketListPage from "./pages/BucketListPage";
import WishlistPage from "./pages/WishlistPage";
import LettersPage from "./pages/LettersPage";
import StudyPage from "./pages/StudyPage";
import SubjectPage from "./pages/SubjectPage";
import TopicPage from "./pages/TopicPage";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminContent from "./pages/AdminContent";
import NotFoundPage from "./pages/NotFoundPage";
import DailyPage from "./pages/DailyPage";
import CustomPage from "./pages/CustomPage";

import BooksPage from "./pages/BooksPage";

import PeriodPage from "./pages/PeriodPage";
import StreakPage from "./pages/StreakPage";
import LoveAnimationPage from "./pages/LoveAnimationPage";
import ChandRaatPage from "./pages/ChandRaatPage";
import EndingPage from "./pages/EndingPage";
import MemeFeedPage from "./pages/MemeFeedPage";
import DecisionPage from "./pages/DecisionPage";
import RestorePage from "./pages/RestorePage";
import BirthdayTheme from "./components/BirthdayTheme";
import BirthdayPage from "./pages/BirthdayPage";

import FinalMemorialPage from "./pages/FinalMemorialPage";

import HisLettersPage from "./pages/HisLettersPage";
import SsoPage from "./pages/SsoPage";


function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{
      height: "100vh", display: "flex",
      alignItems: "center", justifyContent: "center",
      fontSize: "2rem"
    }}>
      💕
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
}

function AppRoutes() {
  const { user, loading: authLoading } = useAuth();
  const { pathname } = useLocation();
  const { siteVisible, visibilityChecked } = useTheme();
  const { settings } = useTheme();
  const [animDismissed, setAnimDismissed] = useState(
    () => sessionStorage.getItem("animSeen") === "true"
  );
  

  // "Open Our World" from NotesHub arrives here (checked before any of the pages below)
  if (window.location.pathname === "/sso") return <SsoPage />;

  // Admin pages are never hidden behind the birthday, decision, "site closed" or other
  // full-screen modes, so switching one of them on can't lock you out.
  if (pathname.startsWith("/admin")) {
    if (authLoading) return null;
    const isAdmin = user?.role === "admin";
    return (
      <Routes>
        <Route path="/admin/login" element={isAdmin ? <Navigate to="/admin" /> : <AdminLogin />} />
        <Route path="/admin/content" element={isAdmin ? <AdminContent /> : <Navigate to="/admin/login" />} />
        <Route path="/admin" element={isAdmin ? <AdminDashboard /> : <Navigate to="/admin/login" />} />
        <Route path="*" element={<Navigate to="/admin" />} />
      </Routes>
    );
  }

  // Show animation if admin toggled it on AND she hasn't seen it this session
  const showAnimation =
    settings?.showLoveAnimation &&
    user?.role !== "admin" &&
    !animDismissed;
  if (!visibilityChecked) return null;

  if (!siteVisible && user?.role !== "admin") {
    return <NotFoundPage />;
  }

  
  if (settings?.websiteDeleted) {
  return <FinalMemorialPage />;
  }
  
  const isBirthday = settings?.showBirthday &&
    user?.role !== "admin" &&
    !sessionStorage.getItem("bdDone");

  if (isBirthday) {
    return (
      <BirthdayPage
        onDone={() => {
          sessionStorage.setItem("bdDone", "true");
          window.location.reload();
        }}
      />
    );
  }



  if (!siteVisible && !user) {
    return (
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    );
  }

  // Show decision page if toggled on from admin
  const showDecision =
    settings?.showDecision &&
    user?.role !== "admin";

  if (showDecision) return <DecisionPage />;

  if (showAnimation) {
    return (
      <LoveAnimationPage
        onDone={() => {
          sessionStorage.setItem("animSeen", "true");
          setAnimDismissed(true);
        }}
      />
    );
  }

  if (settings?.websiteEnded && user?.role !== "admin") {
    return <RestorePage />;
  }

  const showChandRaat =
    settings?.showChandRaat &&
    user?.role !== "admin" &&
    !sessionStorage.getItem("chandRaatSeen");

  if (showChandRaat) {
    return (
      <ChandRaatPage
        onDone={() => {
          sessionStorage.setItem("chandRaatSeen", "true");
          window.location.reload();
        }}
      />
    );
  } 

  

  const showBirthdayTheme = settings?.showBirthday && user?.role !== "admin";

  

  return (
    <>
    

      {showBirthdayTheme && <BirthdayTheme />}

      <Routes>
        {/* Auth */}
        <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage />} />
        <Route path="/admin/login" element={user?.role === "admin" ? <Navigate to="/admin" /> : <AdminLogin />} />


        {/* Main pages */}
        <Route path="/" element={<ProtectedRoute><GirlfriendHome /></ProtectedRoute>} />
        <Route path="/diary" element={<ProtectedRoute><DiaryPage /></ProtectedRoute>} />
        <Route path="/memories" element={<ProtectedRoute><MemoriesPage /></ProtectedRoute>} />
        <Route path="/music" element={<ProtectedRoute><MusicPage /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="/books" element={<ProtectedRoute><BooksPage /></ProtectedRoute>} />
        <Route path="/memes" element={<ProtectedRoute><MemeFeedPage /></ProtectedRoute>} />
        <Route path="/capsules" element={<ProtectedRoute><TimeCapsulePage /></ProtectedRoute>} />

        <Route path="/bucket" element={<ProtectedRoute><BucketListPage /></ProtectedRoute>} />
        <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
        <Route path="/capsules" element={<ProtectedRoute><TimeCapsulePage /></ProtectedRoute>} />

        <Route path="/period" element={<ProtectedRoute><PeriodPage /></ProtectedRoute>} />

        <Route path="/his-diary" element={<ProtectedRoute><HisLettersPage /></ProtectedRoute>} />
        <Route path="/letters" element={<ProtectedRoute><LettersPage /></ProtectedRoute>} />

        <Route path="/streak" element={<ProtectedRoute><StreakPage /></ProtectedRoute>} />
        <Route path="/daily" element={<ProtectedRoute><DailyPage /></ProtectedRoute>} />
        <Route path="/p/:slug" element={<ProtectedRoute><CustomPage /></ProtectedRoute>} />

        {/* Study Corner */}
        {/* <Route path="/study" element={<ProtectedRoute><StudyPage /></ProtectedRoute>} />
      <Route path="/study/subject/:id" element={<ProtectedRoute><SubjectPage /></ProtectedRoute>} />
      <Route path="/study/topic/:id" element={<ProtectedRoute><TopicPage /></ProtectedRoute>} /> */}

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/content" element={<ProtectedRoute role="admin"><AdminContent /></ProtectedRoute>} />


        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
        
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                fontFamily: "DM Sans, sans-serif",
                background: "white",
                color: "#2c1a20",
                borderRadius: "50px",
                boxShadow: "0 4px 20px rgba(232,100,122,0.2)",
                border: "1px solid #fdeef1",
              },
            }}
          />
          <AppRoutes />
        </BrowserRouter>
      </ThemeProvider>
      
    </AuthProvider>
  );
}
