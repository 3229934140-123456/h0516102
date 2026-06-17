import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "@/pages/HomePage";
import CreateDebatePage from "@/pages/CreateDebatePage";
import DebateDetailPage from "@/pages/DebateDetailPage";
import ArchivePage from "@/pages/ArchivePage";
import ProfilePage from "@/pages/ProfilePage";
import NotFoundPage from "@/pages/NotFoundPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/debate/create" element={<CreateDebatePage />} />
        <Route path="/debate/:id" element={<DebateDetailPage />} />
        <Route path="/archive" element={<ArchivePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}
