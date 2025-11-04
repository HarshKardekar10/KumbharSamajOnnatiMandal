// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ContentLayout from "./components/ContentLayout";
import HomePage from "./pages/HomePage";
import NewsPage from "./pages/NewsPage";
import MatrimonyPage from "./pages/MatrimonyPage";
import CreateProfilePage from "./pages/CreateProfilePage";
import PostDetailPage from "./pages/PostDetailPage";
import AboutPage from "./pages/AboutPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfileDetailPage from "./pages/ProfileDetailPage";
import { useAuth } from "./context/AuthContext";

function App() {
  const { loading } = useAuth();

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-warning" role="status"></div>
      </div>
    );

  return (
    <Router>
      <div
        className="app-wrapper d-flex flex-column min-vh-100"
        style={{ backgroundColor: "#FFF7EF" }}
      >
        {/* --- Global Navbar --- */}
        <Navbar />

        {/* --- Main Content Area --- */}
        <main className="flex-grow-1">
          <Routes>
            {/* Home */}
            <Route
              path="/"
              element={
                <ContentLayout>
                  <HomePage />
                </ContentLayout>
              }
            />

            {/* News & Posts */}
            <Route
              path="/news"
              element={
                <ContentLayout>
                  <NewsPage />
                </ContentLayout>
              }
            />
            <Route
              path="/post/:postId"
              element={
                <ContentLayout>
                  <PostDetailPage />
                </ContentLayout>
              }
            />

            {/* Matrimony */}
            <Route
              path="/matrimony"
              element={
                <ContentLayout>
                  <MatrimonyPage />
                </ContentLayout>
              }
            />
            <Route
              path="/matrimony/:profileId"
              element={
                <ContentLayout>
                  <ProfileDetailPage />
                </ContentLayout>
              }
            />
            <Route
              path="/create-profile"
              element={
                <ContentLayout>
                  <CreateProfilePage />
                </ContentLayout>
              }
            />

            {/* Info Pages */}
            <Route
              path="/about"
              element={
                <ContentLayout>
                  <AboutPage />
                </ContentLayout>
              }
            />
            <Route
              path="/events"
              element={
                <ContentLayout>
                  <div className="text-center py-5">
                    <h2 className="fw-bold">🎉 Events Page Coming Soon!</h2>
                    <p className="text-muted">
                      Stay tuned for updates about upcoming Samaj gatherings and
                      festivals.
                    </p>
                  </div>
                </ContentLayout>
              }
            />

            {/* Auth Pages (No layout for full-screen mode) */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Routes>
        </main>

        {/* --- Global Footer --- */}
        <footer className="footer-theme mt-auto text-center py-4">
          <div className="content-container">
            <p className="mb-1 fw-semibold">
              © {new Date().getFullYear()} कुंभार समाजोन्नती मंडळ
            </p>
            <small className="text-muted">
              Built with ❤️ for the Kumbhar Community | Designed by Samaj Web
              Team
            </small>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
