import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Pill, 
  ShoppingCart, 
  LogOut, 
  Menu, 
  X, 
  ArrowLeft 
} from 'lucide-react';

export const Sidebar = ({ 
  sidebarOpen, 
  setSidebarOpen, 
  activeTab, 
  setActiveTab, 
  onBackToSite, 
  onLogout,
  username 
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'medicines', label: 'Medicines', icon: Pill },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
  ];

  return (
    <div className={`bg-indigo-900 text-white transition-all duration-300 fixed h-full z-20 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
      <div className="p-6 flex items-center justify-between">
        {sidebarOpen && <h2 className="text-xl font-bold">Medical Hub Admin</h2>}
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)} 
          className="p-2 hover:bg-indigo-800 rounded-lg"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <nav className="mt-8">
        {navItems.map(item => (
          <button 
            key={item.id}
            onClick={() => setActiveTab(item.id)} 
            className={`w-full flex items-center gap-3 px-6 py-3 hover:bg-indigo-800 transition ${
              activeTab === item.id ? 'bg-indigo-800 border-l-4 border-white' : ''
            }`}
          >
            <item.icon className="w-5 h-5" />
            {sidebarOpen && <span>{item.label}</span>}
          </button>
        ))}
        
        <button 
          onClick={onBackToSite} 
          className="w-full flex items-center gap-3 px-6 py-3 hover:bg-indigo-800 transition mt-4 border-t border-indigo-800"
        >
          <ArrowLeft className="w-5 h-5" />
          {sidebarOpen && <span>Back to Site</span>}
        </button>
      </nav>

      <div className="absolute bottom-0 w-full p-6">
        <button 
          onClick={onLogout} 
          className="w-full flex items-center gap-3 px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition"
        >
          <LogOut className="w-5 h-5" />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
}