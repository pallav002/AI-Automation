import { useState } from 'react';
import { FiCheckCircle, FiAlertCircle, FiClock, FiChevronDown, FiChevronUp } from 'react-icons/fi';

const StatusCard = ({ title, status, message, details }) => {
  const [logsOpen, setLogsOpen] = useState(false);

  const cfg = {
    success: {
      wrap:  'bg-emerald-50 border-emerald-200',
      badge: 'bg-emerald-100 border-emerald-200 text-emerald-700',
      icon:  <FiCheckCircle className="w-5 h-5 text-emerald-600" />,
      label: 'Delivered',
    },
    failed: {
      wrap:  'bg-rose-50 border-rose-200',
      badge: 'bg-rose-100 border-rose-200 text-rose-700',
      icon:  <FiAlertCircle className="w-5 h-5 text-rose-600" />,
      label: 'Failed',
    },
  }[status] ?? {
    wrap:  'bg-slate-50 border-slate-200',
    badge: 'bg-slate-100 border-slate-200 text-slate-500',
    icon:  <FiClock className="w-5 h-5 text-slate-400 animate-pulse" />,
    label: 'Pending',
  };

  return (
    <div className={`p-4 rounded-xl border flex flex-col justify-between transition-all duration-200 hover:shadow-md ${cfg.wrap}`}>
      <div className="flex items-start justify-between min-w-0">
        <div className="text-left space-y-1 min-w-0 flex-1 mr-3">
          <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">{title}</p>
          <h4 className="text-xs font-bold text-slate-800 leading-snug">
            {status === 'pending' || !status ? 'Awaiting pipeline...' : message}
          </h4>
        </div>
        <div className="flex-shrink-0">{cfg.icon}</div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
        <span className={`text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border ${cfg.badge}`}>
          {cfg.label}
        </span>
        {details && (
          <button onClick={() => setLogsOpen(!logsOpen)}
            className="flex items-center space-x-1 text-slate-400 hover:text-slate-700 transition-colors text-[10px] font-bold cursor-pointer">
            <span>{logsOpen ? 'Hide' : 'Logs'}</span>
            {logsOpen ? <FiChevronUp className="w-3 h-3" /> : <FiChevronDown className="w-3 h-3" />}
          </button>
        )}
      </div>

      {logsOpen && details && (
        <div className="mt-2 p-2.5 bg-white border border-slate-200 rounded-lg text-left">
          <p className="text-[9px] font-mono text-slate-500 whitespace-pre-wrap leading-relaxed break-all">{details}</p>
        </div>
      )}
    </div>
  );
};

export default StatusCard;
