import React from 'react';
import { FiHome, FiFileText, FiDatabase, FiSettings, FiHelpCircle, FiArrowRight } from 'react-icons/fi';

/**
 * Sidebar navigation component holding tabs and a premium promotional panel.
 * Made fully interactive to allow swapping views on the dashboard.
 */
const Sidebar = () => {
  return (
    <aside className="bg-[#101114]/85 border-r border-teal-500/10 shadow-2xl w-64 hidden lg:flex flex-col min-h-[calc(100vh-80px)] p-6 space-y-8">
      {/* Sidebar navigation section header */}
      <div className="flex flex-col space-y-1">
        <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">Workspace Navigator</span>
        <span className="text-[12px] font-medium text-slate-400">Content distribution hub</span>
      </div>

      {/* Navigation menu list */}
      <nav className="flex-1 flex flex-col space-y-2.5">
        <button
          className="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all group bg-gradient-to-r from-cyan-500 to-emerald-500 text-white shadow-[0_0_20px_rgba(20,184,166,0.3)] cursor-default"
        >
          <div className="flex items-center space-x-3">
            <FiHome className="w-4 h-4 text-white" />
            <span>Pipeline Control</span>
          </div>
        </button>
      </nav>
    </aside>
  );
};

export default Sidebar;


