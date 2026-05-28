import React from 'react';

/**
 * A beautiful, modern loading screen with dual rotating glowing rings
 * and customizable messages matching our premium purple/indigo design.
 */
const Loader = ({ message = 'Orchestrating content pipelines...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-6">
      <div className="relative w-24 h-24">
        {/* Outer primary glowing spinner ring */}
        <div className="absolute inset-0 rounded-full border-[4px] border-t-cyan-500 border-r-teal-500 border-b-transparent border-l-transparent animate-spin"></div>
        
        {/* Inner reverse spinning accent ring */}
        <div className="absolute inset-3 rounded-full border-[3px] border-t-emerald-400 border-l-cyan-400 border-b-transparent border-r-transparent animate-spin [animation-duration:1.2s] [animation-direction:reverse]"></div>
        
        {/* Deep core glowing pulse element */}
        <div className="absolute inset-8 bg-gradient-to-tr from-cyan-500 to-emerald-500 rounded-full shadow-[0_0_20px_rgba(20,184,166,0.8)] pulse-ring-animation"></div>
      </div>
      
      <div className="space-y-2 max-w-sm">
        <p className="text-xl font-bold tracking-tight text-white bg-gradient-to-r from-cyan-300 to-emerald-200 bg-clip-text text-transparent">

          {message}
        </p>
        <p className="text-xs text-slate-400/80 leading-relaxed animate-pulse">
          Gemini AI is parsing files, drafting outlines, and delivering distributions. Please hold tight.
        </p>
      </div>
    </div>
  );
};

export default Loader;
