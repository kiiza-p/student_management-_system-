import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState("dashboard");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      navigate("/login");
      return;
    }

    const parsed = JSON.parse(storedUser);

    // If old localStorage data is missing firstName, force re-login
    if (!parsed.firstName || !parsed.lastName) {
      localStorage.clear();
      navigate("/login");
      return;
    }

    setUser(parsed);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) return null;

  const menuItems = [
    { key: "dashboard", label: "Dashboard",  icon: "🏠" },
    { key: "students",  label: "Students",   icon: "🎓" },
    { key: "courses",   label: "Courses",    icon: "📚" },
    { key: "grades",    label: "Grades",     icon: "📝" },
    { key: "settings",  label: "Settings",   icon: "⚙️"  },
  ];

  const stats = [
    { label: "Total Students", value: "0", color: "text-blue-600",   bg: "bg-blue-60",   icon: "🎓" },
    { label: "Active Courses",  value: "0", color: "text-green-600",  bg: "bg-green-40",  icon: "📚" },
    { label: "Enrollments",     value: "0", color: "text-purple-600", bg: "bg-purple-50", icon: "📋" },
    { label: "Passed",          value: "0", color: "text-orange-600", bg: "bg-orange-50", icon: "✅" },
  ];

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">

      {/* ── Sidebar ── */}
      <aside className="w-64 bg-blue-700 text-white flex flex-col shadow-lg">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-blue-600">
          <h1 className="text-lg font-bold leading-tight">Student Management</h1>
          <p className="text-blue-200 text-xs mt-1">System</p>
        </div>

        {/* User info */}
        <div className="px-6 py-4 border-b border-blue-600 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-lg font-bold">
            {user.firstName.charAt(0).toUpperCase()}{user.lastName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold">{user.firstName} {user.lastName}</p>
            <p className="text-blue-200 text-xs truncate w-36">{user.email}</p>
          </div>
        </div>

        {/* Nav menu */}
        <nav className="flex-1 px-4 py-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveMenu(item.key)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeMenu === item.key
                  ? "bg-white text-blue-700"
                  : "text-blue-100 hover:bg-blue-600"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-4 py-4 border-t border-blue-600">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-blue-600 transition-colors"
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top navbar */}
        <header className="bg-white shadow-sm px-8 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800 capitalize">{activeMenu}</h2>
            <p className="text-gray-400 text-xs">Welcome back, {user.firstName} {user.lastName}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long", year: "numeric", month: "long", day: "numeric",
              })}
            </span>
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
              {user.firstName.charAt(0).toUpperCase()}{user.lastName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-8">

          {activeMenu === "dashboard" && (
            <>
              {/* Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat) => (
                  <div key={stat.label} className="bg-white rounded-xl shadow-sm p-6 flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full ${stat.bg} flex items-center justify-center text-2xl`}>
                      {stat.icon}
                    </div>
                    <div>
                      <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                      <p className="text-gray-500 text-sm">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent activity */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                  <span className="text-5xl mb-3">📋</span>
                  <p className="text-sm">No recent activity yet</p>
                </div>
              </div>
            </>
          )}

          {activeMenu === "students" && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-800">Students</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors">
                  + Add Student
                </button>
              </div>
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <span className="text-5xl mb-3">🎓</span>
                <p className="text-sm">No students added yet</p>
              </div>
            </div>
          )}

          {activeMenu === "courses" && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-800">Courses</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors">
                  + Add Course
                </button>
              </div>
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <span className="text-5xl mb-3">📚</span>
                <p className="text-sm">No courses added yet</p>
              </div>
            </div>
          )}

          {activeMenu === "grades" && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-6">Grades</h3>
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <span className="text-5xl mb-3">📝</span>
                <p className="text-sm">No grades recorded yet</p>
              </div>
            </div>
          )}

          {activeMenu === "settings" && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-6">Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b">
                  <div>
                    <p className="text-sm font-medium text-gray-700">First Name</p>
                    <p className="text-xs text-gray-400">{user.firstName}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between py-3 border-b">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Last Name</p>
                    <p className="text-xs text-gray-400">{user.lastName}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between py-3 border-b">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Full Name</p>
                    <p className="text-xs text-gray-400">{user.name}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between py-3 border-b">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Email</p>
                    <p className="text-xs text-gray-400">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Account ID</p>
                    <p className="text-xs text-gray-400">#{user.id}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default Dashboard;
