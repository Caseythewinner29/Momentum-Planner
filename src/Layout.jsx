import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from './components/helpers';
import { 
  LayoutDashboard, 
  Calendar, 
  CheckSquare, 
  Settings,
  Menu,
  X,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Layout({ children }) {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Calendar', icon: Calendar, path: '/Calendar' },
    { name: 'Tasks', icon: CheckSquare, path: '/Tasks' },
    { name: 'KC Business', icon: Briefcase, path: '/KCBusiness' },
  ];

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-slate-800 font-sans selection:bg-indigo-100 flex flex-col">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-white hidden md:flex flex-col border-r border-[#D7E2F0] shadow-[2px_0_24px_-12px_rgba(0,0,0,0.05)]">
        <div className="p-8 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center text-lg shrink-0" aria-hidden="true">
              📈
            </div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">
              Momentum Planner
            </h1>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={createPageUrl(item.path)}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group relative overflow-hidden ${
                isActive(item.path)
                  ? 'text-indigo-600 bg-indigo-50'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-[#EDF2F9]'
              }`}
            >
              {isActive(item.path) && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute left-0 w-1 h-6 bg-indigo-600 rounded-r-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              )}
              <item.icon className={`w-5 h-5 transition-colors ${
                isActive(item.path) ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
              }`} />
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-50">
          <div className="px-4 py-3 rounded-xl bg-[#EDF2F9] border border-[#D7E2F0]">
            <p className="text-xs font-medium text-slate-500 mb-1">Pro Tip</p>
            <p className="text-xs text-slate-400">Organize your day, achieve your dreams.</p>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-[#D7E2F0] sticky top-0 z-40">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0" aria-hidden="true">
              📈
            </div>
            <span className="font-bold text-lg text-slate-900">Momentum Planner</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-slate-500 hover:bg-[#EDF2F9] rounded-lg"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-0 top-[73px] z-30 bg-white border-b border-[#D7E2F0] shadow-xl md:hidden p-4"
          >
            <nav className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={createPageUrl(item.path)}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl ${
                    isActive(item.path)
                      ? 'text-indigo-600 bg-indigo-50'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-[#EDF2F9]'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${
                    isActive(item.path) ? 'text-indigo-600' : 'text-slate-400'
                  }`} />
                  {item.name}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="md:pl-64 flex-1 w-full">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {children}
          </motion.div>
        </div>
      </main>

      <footer className="md:pl-64 px-4 pb-8 pt-4 text-center">
        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} Casey Goldstein. All rights reserved.
        </p>
      </footer>
    </div>
  );
}