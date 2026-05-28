import React from 'react';
import { FiCpu, FiMail, FiCheck, FiSettings, FiActivity, FiLinkedin } from 'react-icons/fi';

/**
 * Top header component highlighting the SaaS brand and displaying
 * dynamic indicators representing system configurations (Gemini and Zoho).
 */
const Navbar = ({ apiHealth }) => {
  const geminiConfigured = apiHealth?.gemini_configured ?? false;
  const zohoConfigured = apiHealth?.zoho_configured ?? false;
  const linkedinConnected = apiHealth?.linkedin_connected ?? false;

  return (
    <header className="bg-[#101114]/85 backdrop-blur-[20px] border-b border-teal-500/10 shadow-2xl sticky top-0 z-40 w-full px-6 py-4 flex items-center justify-between">
      {/* Brand logo container */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-500 shadow-[0_0_20px_rgba(20,184,166,0.4)] text-white">
          <FiActivity className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent tracking-tight">
            AutoContent<span className="text-teal-400">.AI</span>
          </h1>
          <p className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Enterprise Edition</p>
        </div>
      </div>

      {/* Configuration Status Telemetry */}
      <div className="hidden md:flex items-center space-x-4">
        {/* Gemini configuration badge */}
        <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
          geminiConfigured 
            ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400' 
            : 'bg-amber-950/40 border-amber-500/20 text-amber-400'
        }`}>
          <FiCpu className="w-3.5 h-3.5" />
          <span>Gemini: {geminiConfigured ? 'Connected' : 'Sandbox Fallback'}</span>
          <span className={`w-1.5 h-1.5 rounded-full ${geminiConfigured ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`}></span>
        </div>

        {/* Zoho configuration badge */}
        <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
          zohoConfigured 
            ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400' 
            : 'bg-amber-950/40 border-amber-500/20 text-amber-400'
        }`}>
          <FiMail className="w-3.5 h-3.5" />
          <span>Zoho SMTP: {zohoConfigured ? 'Active' : 'Sandbox Fallback'}</span>
          <span className={`w-1.5 h-1.5 rounded-full ${zohoConfigured ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`}></span>
        </div>

        {/* LinkedIn Connection Badge */}
        <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
          linkedinConnected 
            ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400' 
            : 'bg-rose-950/40 border-rose-500/20 text-rose-400'
        }`}>
          <FiLinkedin className="w-3.5 h-3.5" />
          <span>LinkedIn: {linkedinConnected ? 'Connected' : 'Not Connected'}</span>
          <span className={`w-1.5 h-1.5 rounded-full ${linkedinConnected ? 'bg-emerald-400 animate-ping' : 'bg-rose-400'}`}></span>
        </div>
      </div>

      {/* System status indicator */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border bg-[#0e1013]/60 border-slate-800/80 text-slate-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
          <span>System Online</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

