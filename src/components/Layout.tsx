import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useTranslation } from '../i18n';
import { LayoutDashboard, Package, Tag, ShoppingCart, History, Settings, Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Layout() {
  const { data } = useStore();
  const lang = data.settings.language;
  const t = useTranslation(lang);
  const isRtl = lang === 'ar';
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: t('dashboard') },
    { to: '/pos', icon: ShoppingCart, label: t('pos') },
    { to: '/products', icon: Package, label: t('products') },
    { to: '/categories', icon: Tag, label: t('categories') },
    { to: '/history', icon: History, label: t('salesHistory') },
    { to: '/settings', icon: Settings, label: t('settings') },
  ];

  return (
    <div className={cn("flex h-screen bg-[#f8fafc] text-[#1e293b] font-sans", isRtl ? "rtl flex-row-reverse" : "ltr flex-row")} dir={isRtl ? "rtl" : "ltr"}>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 z-30 flex flex-col w-[220px] bg-[#1e293b] text-white transition-transform duration-300 lg:static lg:translate-x-0 border-slate-700",
        isRtl ? "border-l right-0 lg:translate-x-0 translate-x-full" : "border-r left-0 -translate-x-full",
        sidebarOpen && (isRtl ? "-translate-x-0" : "translate-x-0")
      )}>
        <div className="p-6 flex items-center justify-between gap-3 border-b border-slate-700/50 lg:justify-start">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white"><path d="M21 16.5C21 16.88 20.79 17.21 20.47 17.38L12.57 21.82C12.41 21.94 12.21 22 12 22C11.79 22 11.59 21.94 11.43 21.82L3.53 17.38C3.21 17.21 3 16.88 3 16.5V7.5C3 7.12 3.21 6.79 3.53 6.62L11.43 2.18C11.59 2.06 11.79 2 12 2C12.21 2 12.41 2.06 12.57 2.18L20.47 6.62C20.79 6.79 21 7.12 21 7.5V16.5Z"/></svg>
            </div>
            <span className="font-bold text-lg tracking-tight">Local Sales</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <nav className="flex-1 flex flex-col py-4 px-3 gap-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => cn(
                "p-3 rounded-lg flex items-center gap-3 transition-colors",
                isActive 
                  ? "bg-blue-600/20 text-blue-400" 
                  : "hover:bg-slate-700/50 text-white opacity-70"
              )}
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></span>
                  ) : (
                    <item.icon size={20} className="flex-shrink-0" />
                  )}
                  <span className="text-sm font-semibold">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700/50">
          <div className="flex items-center gap-3 bg-slate-900/50 p-3 rounded-lg border border-slate-700">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs text-slate-400 uppercase tracking-widest font-mono">Offline Mode</span>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-500">
              <Menu size={24} />
            </button>
            <h2 className="text-xl font-bold hidden lg:block">Overview</h2>
            <div className="h-4 w-[1px] bg-slate-300 hidden lg:block"></div>
            <span className="text-sm text-slate-500 hidden lg:block">{new Date().toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 overflow-hidden flex items-center justify-center">
              <span className="text-xs font-bold text-slate-500">AD</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
        
        <footer className="hidden lg:flex h-12 bg-slate-50 border-t border-slate-200 items-center justify-between px-8 text-[10px] text-slate-400 font-mono">
          <div className="flex gap-4">
            <span>DATABASE: LOCAL_INDEXEDDB_V1</span>
            <span>|</span>
            <span>LAST SYNC: N/A (OFFLINE)</span>
          </div>
          <div className="flex gap-4 font-bold">
            <span className="text-emerald-500">● SYSTEM ONLINE</span>
            <span>V 2.0.4 - BETA</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
