import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  Outlet
} from "react-router-dom";
import { useState, useEffect } from "react";
import { ShieldCheck } from "lucide-react";
import { menuConfig } from "./ui/layout/menuConfig.js";
import { useTheme, ThemeProvider } from "./ui/Settings/themeUtils.jsx";
import Sidebar from "./ui/layout/Sidebar.jsx";
import Header from "./ui/layout/Header.jsx";
import LoginPage from "./(auth)/Login.jsx";
import ForgotPasswordPage from "./(auth)/ForgotPass.jsx";
import OTPVerificationPage from "./(auth)/OtpVerification.jsx";
import ResetPasswordPage from "./(auth)/ResetPassword.jsx";
import SignUpPage from "./(auth)/SignUp.jsx";
import Profile from "./ui/Profile/Profile.jsx";
import Footer from "./ui/layout/Footer.jsx";
import Setting from "./ui/Settings/Settings.jsx";
import { API_URL } from "../config.js";
import axios from "axios";

// Admin Routes
import AdminRoutes from "./admin/routes/AdminRoutes.jsx";

import ToastProvider from "./ui/common/CostumeTost.jsx";

import AIChatbot from "./components/ChatBot/AIChatbot.jsx";

import Dashboard from "./components/Rajyug_Attendance_System/dashboard/Dashboard.jsx";
import AttendanceGallery from "./components/Rajyug_Attendance_System/attendance-gallery/AttendanceGallery.jsx"
import EvidenceGallery from "./components/Rajyug_Attendance_System/evidence-gallery/EvidenceGallery.jsx"
import FaceRegistration from "./components/Rajyug_Attendance_System/face-registration/FaceRegistration.jsx";
import ActiveLabourCheckInList from "./components/Rajyug_Attendance_System/labour-list/ActiveLabourCheckInList.jsx";
import ArchiveLabourManagement from "./components/Rajyug_Attendance_System/labour-list/ArchiveLabourManagement.jsx";
import EditLabour from "./components/Rajyug_Attendance_System/labour-list/EditLabour.jsx";
import LiveAttendence from "./components/Rajyug_Attendance_System/live-attendence/LiveAttendence.jsx";
import ProjectManagement from "./components/Rajyug_Attendance_System/labour-list/ProjectManagement.jsx"

import CCTVDashboard from "./components/Cctv-Surveillance/Dashboard/CCTVDashboard.jsx";
import LiveCamera from "./components/Cctv-Surveillance/LiveView/LiveCamera.jsx";
import DeviceList from "./components/Cctv-Surveillance/LiveView/DeviceList.jsx";
import ListCamera from "./components/Cctv-Surveillance/CameraManagement/ListCamera.jsx";
import AddCamera from "./components/Cctv-Surveillance/CameraManagement/AddCamera.jsx";
import ViewCamera from "./components/Cctv-Surveillance/CameraManagement/ViewCamera.jsx";
import EditCamera from "./components/Cctv-Surveillance/CameraManagement/EditCamera.jsx";
import AlertGallery from "./components/Cctv-Surveillance/AlertGallery/AlertGallery.jsx";
// Create a CSS string for the hide-scrollbar class


import DetectionDashboard from "./components/Instruction_Detection_System/dashboard/DetectionDashboard.jsx"
import DetectionAlertGallery from "./components/Instruction_Detection_System/detection-alert-gallery/DetectionAlertGallery.jsx"
import DetectionListCamera from "./components/Instruction_Detection_System/detection-camera-management/DetectionListCamera.jsx"
import DetectionAddCamera from "./components/Instruction_Detection_System/detection-camera-management/DetectionAddCamera.jsx"
import DetectionEditCamera from "./components/Instruction_Detection_System/detection-camera-management/DetectionEditCamera.jsx"
import DetectionViewCamera from "./components/Instruction_Detection_System/detection-camera-management/DetectionViewCamera.jsx"
import DetectionDeviceList from "./components/Instruction_Detection_System/detection-live-view/DetectionDeviceList.jsx"
import DetectionLiveCamera from "./components/Instruction_Detection_System/detection-live-view/DetectionLiveCamera.jsx"
import AssemblyManagement from "./components/Rajyug_Attendance_System/Assembly Management/Assembly Management.jsx"

import GateEntry from "./components/Transport/GateEntry.jsx";
import GateEntryList from "./components/Transport/GateEntryList.jsx";
import TransportDashboard from "./components/Transport/TransportDashboard.jsx"
import VehicleSchedule from "./components/Transport/Passes/VehicleSchedule.jsx"
import AddSchedule from "./components/Transport/Passes/AddSchedule.jsx";
import DriverEntryList from "./components/Transport/DriverEntryList.jsx"

import DriverApprovalList from "./components/Transport/DriverApprovalList.jsx";
import VehicleApprovalList from "./components/Transport/Vehicleapprovallist.jsx";
import RegisteredDrivers from "./components/Transport/RegisteredDrivers.jsx";
import RegisteredVehicles from "./components/Transport/RegisteredVehicles.jsx";

import ListVisitor from "./components/VisitorManagement/ListVisitor.jsx";
import DashboardOverview from "./components/VisitorManagement/Dashboard/Dashboard.jsx";
import AuditLogList from "./components/VisitorManagement/AuditLog/AuditLogList.jsx";
import BlacklistedVisitors from "./components/VisitorManagement/BlacklistedVisitors/BlacklistedVisitors.jsx";
import NotificationsPage from "./components/VisitorManagement/NotificationsPage/NotificationsPage.jsx";
import VisitorApprovalModule from "./components/VisitorManagement/VisitorApprovalModule/VisitorApprovalModule.jsx";
import PreRegistrationList from "./components/VisitorManagement/Pre-registration/PreRegistrationList.jsx";


import DashboardPage from "./components/Assembly_Management_System/DashboardPage.jsx"
import Live_view from "./components/Assembly_Management_System/Live_view.jsx"
import AssemblyListCamera from "./components/Assembly_Management_System/AssemblyListCamera.jsx";
import AssemblyEvidenceGallery from "./components/Assembly_Management_System/AssemblyEvidenceGallery.jsx";
import AssemblyReports from "./components/Assembly_Management_System/AssemblyReports.jsx"
import PersonCount from "./components/Assembly_Management_System/PersonCount.jsx";

import SafetyDetectionDashboard from "./components/Safety Detection System/SafetyDetectionDashboard.jsx";
import CameraManagement from "./components/Safety Detection System/CameraManagement.jsx";
import SafetyEvidenceGallery from "./components/Safety Detection System/EvidenceGallery.jsx";
import LiveView from "./components/Safety Detection System/LiveView.jsx";

import AdminDashboard from "./components/Rios_Smart_Admin/Admindashboard.jsx";


import OrganizationManagement from "./components/Organization_Management/OrganizationManagement.jsx";
import EmployeeManagement from "./components/Employee_Management/EmployeeManagement.jsx"

//Employee get pass

import GateOutPassManagement from "./components/EmployeePremisesManagement/GateOutPassManagement.jsx";
import GatePassReport from "./components/EmployeePremisesManagement/GatePassReport.jsx";
import PassManagement from "./components/EmployeePremisesManagement/PassManagement.jsx";
import GateOutPassNotifications from "./components/EmployeePremisesManagement/GateOutPassNotifications.jsx";

// voice timesheet
import VoiceAdminDashboard from "./components/VoiceAI/Admin/AdminDashboard.jsx";
import VoiceTimesheet from "./components/VoiceAI/voice-time-sheet/Voice-timesheet.jsx";
import VoiceAiChatBot from "./components/VoiceAI/AiChatBot/AiChatBot.jsx";
import VoiceWorkers from "./components/VoiceAI/Workers/Workers.jsx";
import VoiceDepartment from "./components/VoiceAI/Department/Department.jsx";
import VoiceWorkLogs from "./components/VoiceAI/WorkLogs/WorkLogs.jsx";
import VoiceAIAnalytics from "./components/VoiceAI/AIAnalytics/AIAnalytics.jsx";
import VoiceProductivityInsights from "./components/VoiceAI/ProductivityInsights/ProductivityInsights.jsx";
import VoiceAIGeneratedReports from "./components/VoiceAI/AIGeneratedReports/AIGeneratedReports.jsx";
import VoiceWorkPatternAnalysis from "./components/VoiceAI/WorkPatternAnalysis/WorkPatternAnalysis.jsx";
import VoiceReports from "./components/VoiceAI/Reports/Reports.jsx";
import AiChatBot from "./components/VoiceAI/AiChatBot/AiChatBot.jsx";
import VoiceTimesheetList from "./components/VoiceAI/voice-time-sheet/VoiceTimesheetList.jsx";

import CanteenDashboard from "./components/Smart_Canteen/dashboard/Dashboard.jsx";
import CanteenLiveMonitoring from "./components/Smart_Canteen/monitoring/LiveMonitoring.jsx";
import CanteenTracking from "./components/Smart_Canteen/entry-exit-traking/EntryExitTracking.jsx";
import CanteenOccupancy from "./components/Smart_Canteen/occupancy-monitoring/OccupancyMonitoring.jsx";
import CanteenValidation from "./components/Smart_Canteen/smart-validation/SmartValidation.jsx";
import CanteenDistribution from "./components/Smart_Canteen/food-distribution/FoodDistribution.jsx";
import CanteenStay from "./components/Smart_Canteen/stay-monitoring/EmployeeStayMonitoring.jsx";
import CanteenAlerts from "./components/Smart_Canteen/alerts/Alerts.jsx";
import CanteenReportLogs from "./components/Smart_Canteen/report-logs/ReportLogs.jsx";

import WildlifeDashboard from "./components/Animal_Detection/demo.jsx";

const scrollbarStyles = `
  * {
    /* For IE and Edge */
    -ms-overflow-style: none;
    /* For Firefox */
    scrollbar-width: none;
  }
  
  *::-webkit-scrollbar {
    /* For Chrome, Safari, and Opera */
    display: none;
  }
`;

const AppContent = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const { theme, themeUtils } = useTheme();

  useEffect(() => {
    // Memory management for browsers
    if (typeof window !== 'undefined') {
      // Force garbage collection hint (only works in some browsers with flags enabled)
      if (window.gc) {
        const gcInterval = setInterval(() => {
          try {
            window.gc();
            console.log('Garbage collection triggered');
          } catch (e) {
            // Silent fail - gc might not be available
          }
        }, 30000);

        return () => clearInterval(gcInterval);
      }

      // Memory monitoring (no automatic action, just logging)
      const memoryMonitor = setInterval(() => {
        if (window.performance && window.performance.memory) {
          const usedMemory = Math.round(window.performance.memory.usedJSHeapSize / 1048576);
          const totalMemory = Math.round(window.performance.memory.totalJSHeapSize / 1048576);
          const limit = Math.round(window.performance.memory.jsHeapSizeLimit / 1048576);

          console.log(`Memory usage: ${usedMemory}MB / ${totalMemory}MB (Limit: ${limit}MB)`);

          if (usedMemory > 500) { // 500MB warning
            console.warn('⚠️ High memory usage detected! Consider reloading the page if experiencing issues.');

            // Optional: Clear image caches if available
            if (window.imageCache) {
              window.imageCache = {};
            }
          }
        }
      }, 60000);

      return () => clearInterval(memoryMonitor);
    }
  }, []);
  // ========== END OF MEMORY MANAGEMENT CODE ==========

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData && userData !== "undefined") {
      try {
        setUser(JSON.parse(userData));
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Failed to parse user data from localStorage:", error);
        localStorage.removeItem("user");
      }
    }
    setLoading(false);

    // Inject the scrollbar styles into the document head
    const styleElement = document.createElement("style");
    styleElement.textContent = scrollbarStyles;
    document.head.appendChild(styleElement);

    // Clean up on unmount
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/api/users/login`, {
        email,
        password,
      });

      if (response.data && response.data.success) {
        const { token, user: userData } = response.data;

        // Store both user data and token
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("token", token);

        setUser(userData);
        setIsAuthenticated(true);
        return { success: true };
      } else {
        return {
          success: false,
          error:
            response.data?.message ||
            "Login failed. Please check your credentials.",
        };
      }
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          "An error occurred during login. Please try again later.",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setIsAuthenticated(false);
  };

  const ProtectedRoute = ({ children }) => {
    if (loading) {
      return (
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ backgroundColor: themeUtils.getBgColor("default") }}
        >
          <div
            className="animate-spin rounded-full h-12 w-12 border-b-2"
            style={{ borderColor: theme.headerBg || "#6366f1" }}
          />
        </div>
      );
    }
    return isAuthenticated ? children : <Navigate to="/login" />;
  };

  // ... (imports are already at top, ensure menuConfig is there)

  const RoleProtectedRoute = ({ children }) => {
    const location = useLocation();
    const userRole = user?.role || "user";

    // Check if the current path (or parent path) is allowed
    // We might need to match approximate paths if they have params
    // For now, strict match or startWith as per menuConfig logic
    const hasAccess = menuConfig.hasAccess(userRole, location.pathname);

    if (!hasAccess) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <ShieldCheck size={48} className="text-red-500 mb-4" />
          <h2
            className="text-2xl font-bold mb-2"
            style={{ color: themeUtils.getTextColor(true) }}
          >
            Access Denied
          </h2>
          <p style={{ color: themeUtils.getTextColor(false) }}>
            You do not have permission to view this page.
          </p>
        </div>
      );
    }

    return children;
  };

  return (
    <div
      className="font-sans"
      style={{ backgroundColor: themeUtils.getBgColor("default") }}
    >
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage onLogin={login} />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/otp-verification" element={<OTPVerificationPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <AdminRoutes />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div
                className="flex h-screen overflow-hidden"
                style={{ backgroundColor: themeUtils.getBgGradient() }}
              >
                <Sidebar
                  isSidebarCollapsed={isSidebarCollapsed}
                  setIsSidebarCollapsed={setIsSidebarCollapsed}
                  sidebarOpen={sidebarOpen}
                  setSidebarOpen={setSidebarOpen}
                />

                <div className="flex flex-col flex-1 overflow-hidden">
                  <Header
                    sidebarOpen={sidebarOpen}
                    setSidebarOpen={setSidebarOpen}
                    user={user}
                    onLogout={logout}
                  />

                  <main
                    className="flex-1 overflow-y-auto hide-scrollbar pb-2"
                    style={{
                      backgroundColor: themeUtils.getBgColor("default"),
                    }}
                  >
                    <div className={location.pathname === "/AIchatbot" ? "" : "p-4"}>
                      {/* Apply Role Protection to all inner routes */}
                      {/* Note: RoleProtectedRoute needs to wrap the Routes, but we need to ensure it only runs for inner routes if path matches */}
                      {/* Actually, Routes matches deeply. */}
                      <RoleProtectedRoute>
                        <Routes>
                          <Route path="/profile" element={<Profile />} />
                          <Route path="/settings" element={<Setting />} />

                          <Route path="/AIchatbot" element={<AIChatbot />} />

                          <Route path="/Rajyug-Dashboard" element={<Dashboard />} />
                          <Route path="/face-registration" element={<FaceRegistration />} />
                          <Route path="/labour-management" element={<ProjectManagement />} />
                          <Route path="/Edit-labour/:labourId" element={<EditLabour />} />
                          <Route path="/live-attendence" element={<LiveAttendence />} />


                          <Route path="/attendance-gallery" element={<AttendanceGallery />} />
                          <Route path="/evidence-gallery" element={<EvidenceGallery />} />

                          <Route path="/archive-labours" element={<ArchiveLabourManagement />} />
                          <Route path="/pending-checkout" element={<ActiveLabourCheckInList />} />

                          {/* CCTV Surveillance Routes */}
                          <Route path="/cctv-dashboard" element={<CCTVDashboard />} />
                          <Route path="/live-view" element={<LiveCamera />} />
                          <Route path="/device-list" element={<DeviceList />} />
                          <Route path="/camera-management" element={<ListCamera />} />
                          <Route path="/AddCamera" element={<AddCamera />} />
                          <Route path="/ViewCamera/:camera_id" element={<ViewCamera />} />
                          <Route path="/EditCamera/:camera_id" element={<EditCamera />} />
                          <Route path="/alert-gallery" element={<AlertGallery />} />

                          <Route path="/instruction-dashbord" element={<DetectionDashboard />} />
                          <Route path="/detection-alert-gallery" element={<DetectionAlertGallery />} />
                          <Route path="/detection-camera-management" element={<DetectionListCamera />} />
                          <Route path="/detection-add-camera" element={<DetectionAddCamera />} />
                          <Route path="/detection-view-camera/:camera_id" element={<DetectionViewCamera />} />
                          <Route path="/detection-edit-camera/:camera_id" element={<DetectionEditCamera />} />
                          <Route path="/detection-device-list" element={<DetectionDeviceList />} />
                          <Route path="/detection-live-view" element={<DetectionLiveCamera />} />
                          <Route path="/assembly-management" element={<AssemblyManagement />} />
                          <Route path="/animal-detection" element={<WildlifeDashboard />} />

                          {/* Transport Management Routes */}
                          <Route path="/gate-entry" element={<GateEntry />} />
                          <Route path="/gate-entry-list" element={<GateEntryList />} />
                          <Route path="/transport-dashboard" element={<TransportDashboard />} />
                          <Route path="/transport-schedule" element={<VehicleSchedule />} />
                          <Route path="/add-schedule" element={<AddSchedule />} />
                          <Route path="/driver-entry-list" element={<DriverEntryList />} />

                          {/* Visitor Management Routes */}
                          <Route path="/visitor-management" element={<ListVisitor />} />
                          <Route path="/dashboard" element={<DashboardOverview />} />
                          <Route path="/audit-log" element={<AuditLogList />} />
                          <Route path="/BlacklistedVisitors" element={<BlacklistedVisitors />} />
                          <Route path="/NotificationsPage" element={<NotificationsPage />} />
                          <Route path="/VisitorApprovalModule" element={<VisitorApprovalModule />} />
                          <Route path="/PreRegistrationList" element={<PreRegistrationList />} />

                          <Route path="/driver-approval-list" element={<DriverApprovalList />} />
                          <Route path="/vehicle-approval-list" element={<VehicleApprovalList />} />
                          <Route path="/registered-drivers" element={<RegisteredDrivers />} />
                          <Route path="/registered-vehicles" element={<RegisteredVehicles />} />


                          {/* Safety Detection System Routes */}
                          <Route path="/SafetyDetection/Dashboard" element={<SafetyDetectionDashboard />} />
                          <Route path="/SafetyDetection/CameraManagement" element={<CameraManagement />} />
                          <Route path="/SafetyDetection/evidenceGallery" element={<SafetyEvidenceGallery />} />
                          <Route path="/SafetyDetection/LiveView" element={<LiveView />} />


                          <Route path="/dashboard-page" element={<DashboardPage />} />
                          <Route path="/assembly-live-view" element={<Live_view />} />
                          <Route path="/assembly-camera-management" element={<AssemblyListCamera />} />
                          <Route path="/assembly-evidence-gallery" element={<AssemblyEvidenceGallery />} />
                          <Route path="/assembly-reports" element={<AssemblyReports />} />
                          <Route path="/person-count" element={<PersonCount />} />

                          {/*ADMIN System Routes */}

                          <Route path="/admindashboard" element={<AdminDashboard />} />


                          {/* organization Routes */}

                          <Route path="/organization-management" element={<OrganizationManagement />} />
                          {/* employee Routes */}
                          <Route path="/employee-management" element={<EmployeeManagement />} />

                          {/* employee get Pass Routes */}
                          <Route path="/out-pass" element={<GateOutPassManagement />} />
                          <Route path="/pass-report" element={<GatePassReport />} />
                          <Route path="/pass-management" element={<PassManagement />} />
                          <Route path="/pass-notification" element={<GateOutPassNotifications />} />

                          {/* Canteen Routes */}
                          <Route path="/canteen-dashboard" element={<CanteenDashboard />} />
                          <Route path="/canteen-monitoring" element={<CanteenLiveMonitoring />} />
                          <Route path="/canteen-tracking" element={<CanteenTracking />} />
                          <Route path="/canteen-occupancy" element={<CanteenOccupancy />} />
                          <Route path="/canteen-validation" element={<CanteenValidation />} />
                          <Route path="/canteen-distribution" element={<CanteenDistribution />} />
                          <Route path="/canteen-stay" element={<CanteenStay />} />
                          <Route path="/canteen-alerts" element={<CanteenAlerts />} />
                          <Route path="/canteen-report-logs" element={<CanteenReportLogs />} />

                          {/* VoiceAI Routes */}
                          <Route path="/AI-dashboard" element={<VoiceAdminDashboard />} />
                          <Route path="/AI-Assistant" element={<VoiceTimesheet />} />
                          <Route path="/worker" element={<VoiceWorkers />} />
                          <Route path="/department" element={<VoiceDepartment />} />
                          <Route path="/work-logs" element={<VoiceWorkLogs />} />
                          <Route path="/ai-analytics" element={<VoiceAIAnalytics />} />
                          <Route path="/productivity-insights" element={<VoiceProductivityInsights />} />
                          <Route path="/ai-generated-reports" element={<VoiceAIGeneratedReports />} />
                          <Route path="/work-pattern-analysis" element={<VoiceWorkPatternAnalysis />} />
                          <Route path="/AI-Voicereport" element={<VoiceReports />} />
                          <Route path="/SuperAdminDashboard" element={<VoiceAdminDashboard />} />
                          <Route path="/ExecutiveDashboard" element={<VoiceAdminDashboard />} />
                          <Route path="/CustomerDashboard" element={<VoiceAdminDashboard />} />
                          <Route path="/timesheet-list" element={<VoiceTimesheetList />} />

                          {/* Add other specific routes here when their components are ready */}
                          <Route
                            path="*"
                            element={
                              <div className="text-center mt-10 opacity-50">
                                Select a menu item from the sidebar
                              </div>
                            }
                          />
                        </Routes>
                      </RoleProtectedRoute>
                    </div>
                  </main>

                  <Footer />
                </div>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
