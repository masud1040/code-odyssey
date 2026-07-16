import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminRoute } from "@/components/AdminRoute";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import CourseDetail from "./pages/CourseDetail.tsx";
import Payment from "./pages/Payment.tsx";
import Auth from "./pages/Auth.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import MyClass from "./pages/MyClass.tsx";
import { AdminLayout } from "./pages/admin/AdminLayout";
import Overview from "./pages/admin/Overview";
import CoursesAdmin from "./pages/admin/CoursesAdmin";
import BatchesAdmin from "./pages/admin/BatchesAdmin";
import EnrollmentsAdmin from "./pages/admin/EnrollmentsAdmin";
import { FeaturesAdmin, RoadmapAdmin, TestimonialsAdmin, FaqsAdmin } from "./pages/admin/CrudList";
import SettingsAdmin from "./pages/admin/SettingsAdmin";
import SupportSessionsAdmin from "./pages/admin/SupportSessionsAdmin";
import CourseContentAdmin from "./pages/admin/CourseContentAdmin";
import AssignmentsAdmin from "./pages/admin/AssignmentsAdmin";
import PagesAdmin from "./pages/admin/PagesAdmin";
import MessagesAdmin from "./pages/admin/MessagesAdmin";
import InstructorsAdmin from "./pages/admin/InstructorsAdmin";
import AdminsAdmin from "./pages/admin/AdminsAdmin";
import CareersAdmin from "./pages/admin/CareersAdmin";

import SitePage from "./pages/SitePage";
import { FloatingSupport } from "./components/FloatingSupport";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/course/:courseId" element={<CourseDetail />} />
            <Route path="/p/:slug" element={<SitePage />} />
            <Route path="/course/:courseId/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/my-class" element={<ProtectedRoute><MyClass /></ProtectedRoute>} />
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<Overview />} />
              <Route path="courses" element={<CoursesAdmin />} />
              <Route path="content" element={<CourseContentAdmin />} />
              <Route path="batches" element={<BatchesAdmin />} />
              <Route path="support" element={<SupportSessionsAdmin />} />
              <Route path="enrollments" element={<EnrollmentsAdmin />} />
              <Route path="assignments" element={<AssignmentsAdmin />} />
              <Route path="features" element={<FeaturesAdmin />} />
              <Route path="roadmap" element={<RoadmapAdmin />} />
              <Route path="testimonials" element={<TestimonialsAdmin />} />
              <Route path="faqs" element={<FaqsAdmin />} />
              <Route path="settings" element={<SettingsAdmin />} />
              <Route path="pages" element={<PagesAdmin />} />
              <Route path="messages" element={<MessagesAdmin />} />
              <Route path="instructors" element={<InstructorsAdmin />} />
              <Route path="admins" element={<AdminsAdmin />} />
              <Route path="careers" element={<CareersAdmin />} />

            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
          <FloatingSupport />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
