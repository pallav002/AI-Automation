import React, { useEffect } from 'react';
import { FiCheckCircle, FiXCircle, FiX } from 'react-icons/fi';

/**
 * Highly responsive toast alerts rendered fixed at the bottom right.
 * Auto-fades after 6 seconds and supports manual dismissal.
 */
const Alert = ({ type = 'success', message, onClose }) => {
  useEffect(() => {
    const autoDismissTimer = setTimeout(() => {
      onClose();
    }, 6000);
    return () => clearTimeout(autoDismissTimer);
  }, [onClose]);

  const isSuccess = type === 'success';

  return (
    <div
      role="alert"
      className={`fixed bottom-6 right-6 z-50 flex items-start space-x-4 max-w-md p-4 rounded-xl border backdrop-blur-lg shadow-2xl transition-all duration-300 animate-slide-in ${
        isSuccess
          ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
          : 'bg-rose-950/80 border-rose-500/30 text-rose-100 shadow-[0_0_20px_rgba(244,63,94,0.15)]'
      }`}
    >
      <div className="flex-shrink-0 mt-0.5">
        {isSuccess ? (
          <FiCheckCircle className="w-5 h-5 text-emerald-400" />
        ) : (
          <FiXCircle className="w-5 h-5 text-rose-400" />
        )}
      </div>
      
      <div className="flex-1 text-sm font-medium pr-2 leading-relaxed">
        {message}
      </div>
      
      <button
        onClick={onClose}
        aria-label="Dismiss Alert"
        className={`flex-shrink-0 p-1 rounded-md transition-colors ${
          isSuccess 
            ? 'text-emerald-400 hover:bg-emerald-800/40 hover:text-white' 
            : 'text-rose-400 hover:bg-rose-800/40 hover:text-white'
        }`}
      >
        <FiX className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Alert;
