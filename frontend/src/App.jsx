import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import AuthorProfile from "./pages/AuthorProfile";
import BlogDetail from "./pages/BlogDetail";
import Dashboard from "./pages/Dashboard";
import EditBlog from "./pages/EditBlog";
import EditProfile from "./pages/EditProfile";
import ForgotPassword from "./pages/ForgotPassword";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import ResetPassword from "./pages/ResetPassword";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import WriteBlog from "./pages/WriteBlog";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/blog/:id" element={<BlogDetail />} />
            <Route path="/author/:id" element={<AuthorProfile />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/write" element={<WriteBlog />} />
              <Route path="/blog/:id/edit" element={<EditBlog />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/settings/profile" element={<EditProfile />} />
            </Route>

            {/* The address of the write page in version 1 */}
            <Route path="/blog/add-new" element={<Navigate to="/write" replace />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}
