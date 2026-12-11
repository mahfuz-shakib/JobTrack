import { createBrowserRouter, Navigate } from "react-router";
import Home from "../Pages/Home";
import Login from "../Pages/Login";
import Register from "../Pages/Register";
import Dashboard from "../Pages/Dashboard";
import Jobs from "../Pages/Jobs";
import JobForm from "../Pages/JobForm";
import JobDetails from "../Pages/JobDetails";
import Calendar from "../Pages/Calendar";
import DashboardLayout from "../Layout/DashboardLayout";
import RootLayout from "../Layout/RootLayout";
import PrivateRoute from "../PrivateRoute/PrivateRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: Home },
      { path: "login", Component: Login },
      { path: "register", Component: Register },
      {
        path: "dashboard",
        element: <PrivateRoute><DashboardLayout /></PrivateRoute>,
        children: [
          { index: true, Component: Dashboard },
          { path: "jobs", Component: Jobs },
          { path: "jobs/new", Component: JobForm },
          { path: "jobs/:id", Component: JobDetails },
          { path: "jobs/:id/edit", Component: JobForm },
          { path: "calendar", Component: Calendar },
        ],
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
