import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/DashBoard";
import Profile from "./pages/Profile";
import Projects from "./pages/Projects";
import BrowseProjects from "./pages/BrowseProjects";
import ProjectDetails from "./pages/ProjectDetails";
import ReceivedRequests from "./pages/ReceivedRequests";
import SentRequests from "./pages/SentRequests";
import MyTeams from "./pages/MyTeams";
import EditProject from "./pages/EditProject";
import Notifications from "./pages/Notifications";
import TeamDiscussion from "./pages/TeamDiscussion";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />

                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/projects/create" element={<Projects />} />
                    <Route path="/projects" element={<BrowseProjects />} />
                    <Route path="/projects/:id" element={<ProjectDetails />} />
                    <Route path="/projects/:id/discussion" element={<TeamDiscussion />} />
                    <Route path="/projects/edit/:id" element={<EditProject />} />
                    <Route path="/requests/received" element={<ReceivedRequests />} />
                    <Route path="/requests/sent" element={<SentRequests />} />
                    <Route path="/teams/my" element={<MyTeams />} />
                    <Route path="/notifications" element={<Notifications />} />
                </Route>

                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;