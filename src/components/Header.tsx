import React from 'react';
import { Store, User, LogOut, Coffee, ShieldAlert } from 'lucide-react';
import { CustomUser } from '../types.ts';

interface HeaderProps {
  user: CustomUser | null;
  isAdminMode: boolean;
  onToggleAdminMode: (admin: boolean) => void;
  onLoginGoogle: () => void;
  onLogout: () => void;
  onDemoLogin: (role: 'customer' | 'admin') => void;
}

export default function Header({
  user,
  isAdminMode,
  onToggleAdminMode,
  onLoginGoogle,
  onLogout,
  onDemoLogin,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-rose-100 shadow-sm" id="main-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onToggleAdminMode(false)}>
          <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
            <Coffee className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-2xl font-serif font-bold tracking-tight text-amber-950 block">
              tokorotiku<span className="text-orange-600 font-sans">.</span>
            </span>
            <span className="text-[10px] font-mono tracking-widest uppercase text-amber-800 -mt-1 block">
              Premium Bakehouse
            </span>
          </div>
        </div>

        {/* Roles & Quick Swithes */}
        <div className="flex items-center flex-wrap gap-2">
          {user ? (
            <div className="flex items-center gap-3">
              {/* Role Indicator Buttons */}
              {user.isAdmin && (
                <div id="role-selector" className="join bg-amber-50 p-1 rounded-xl border border-amber-200">
                  <button
                    onClick={() => onToggleAdminMode(false)}
                    className={`join-item btn btn-xs border-none rounded-lg ${
                      !isAdminMode
                        ? 'bg-amber-850 bg-orange-600 text-white hover:bg-orange-700'
                        : 'bg-transparent text-amber-900 hover:bg-amber-100'
                    }`}
                  >
                    Mode Pelanggan
                  </button>
                  <button
                    onClick={() => onToggleAdminMode(true)}
                    className={`join-item btn btn-xs border-none rounded-lg ${
                      isAdminMode
                        ? 'bg-amber-900 bg-amber-950 text-white hover:bg-amber-900'
                        : 'bg-transparent text-amber-900 hover:bg-amber-100'
                    }`}
                  >
                    Mode Admin Outlet 🛡️
                  </button>
                </div>
              )}

              {/* User Avatar Card */}
              <div id="user-profile" className="flex items-center gap-2 bg-amber-100/50 px-3 py-1.5 rounded-xl border border-amber-200/50">
                <div className="avatar placeholder">
                  <div className="bg-amber-800 text-amber-100 w-8 rounded-lg flex items-center justify-center font-bold text-xs uppercase">
                    {user.displayName ? user.displayName.substring(0, 2) : 'PL'}
                  </div>
                </div>
                <div className="hidden sm:block text-left text-xs">
                  <span className="font-semibold block text-amber-950 truncate max-w-[120px]">
                    {user.displayName || 'User Toko'}
                  </span>
                  <span className="text-[10px] text-amber-800 block truncate max-w-[120px]">
                    {user.isAdmin ? `Admin: ${user.adminOutletId ? user.adminOutletId.replace('outlet_', '') : 'Global'}` : 'Pelanggan'}
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  title="Logout"
                  className="btn btn-ghost btn-xs btn-circle text-amber-900 hover:bg-rose-100 hover:text-rose-700 ml-1"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center flex-wrap gap-2" id="login-controls">
              {/* Demo Sign-Ins */}
              <div className="flex gap-1 bg-amber-50 p-1 rounded-xl border border-amber-100 text-xs items-center">
                <span className="px-2 text-[10px] font-semibold text-amber-800 uppercase tracking-wider">Demo:</span>
                <button
                  onClick={() => onDemoLogin('customer')}
                  className="btn btn-outline btn-xs border-amber-200 text-amber-950 hover:bg-amber-900 hover:text-white rounded-lg px-2 h-7"
                >
                  Pelanggan
                </button>
                <button
                  onClick={() => onDemoLogin('admin')}
                  className="btn btn-outline btn-xs border-amber-200 text-amber-950 hover:bg-amber-900 hover:text-white rounded-lg px-2 h-7"
                >
                  Admin Denpasar 🔑
                </button>
              </div>

              {/* Main Auth Button */}
              <button
                onClick={onLoginGoogle}
                className="btn btn-sm bg-orange-600 hover:bg-orange-700 text-white border-none rounded-xl font-medium shadow-sm transition-all"
              >
                <User className="w-4 h-4" />
                Masuk via Google
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
