import { Navigate, Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { useCase } from "../context/CaseContext";

export default function AppLayout() {
  const { user } = useCase();
  const { pathname } = useLocation();

  // Route guard — in the connected-backend version this will check a real
  // session/token instead of local mock state.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // The dashboard needs more width than the step pages.
  const wide = pathname.endsWith("/dashboard");

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar />
        <div className={`content page-fade${wide ? " wide" : ""}`}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
