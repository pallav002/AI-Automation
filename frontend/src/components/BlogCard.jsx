import { useState } from 'react';
import { FiCopy, FiCheck, FiLinkedin, FiExternalLink, FiRefreshCw } from 'react-icons/fi';

const BlogCard = ({ blog, index, onApprove, onRegenerate, approveState = {} }) => {
  const [copied, setCopied] = useState(false);
  const { posting = false, posted = false, regenerating = false } = approveState;

  const copy = async () => {
    await navigator.clipboard.writeText(`${blog.title}\n\n${blog.content}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isLinkedIn = index === 0 || index === 1;

  const badge = isLinkedIn
    ? <span className="flex items-center space-x-1 text-[9px] font-bold text-blue-700 bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-full">
        <FiLinkedin className="w-2.5 h-2.5" /><span>LinkedIn {index + 1}</span>
      </span>
    : <span className="flex items-center space-x-1 text-[9px] font-bold text-violet-700 bg-violet-100 border border-violet-200 px-2 py-0.5 rounded-full">
        <FiExternalLink className="w-2.5 h-2.5" /><span>Webhook</span>
      </span>;

  const renderContent = (raw) => {
    if (!raw) return null;
    return raw.split('\n').map((line, i) => {
      const t = line.trim();
      if (t === '') return <div key={i} className="h-2" />;
      if (t.startsWith('#')) {
        return <p key={i} className="text-[10px] text-violet-500 font-semibold leading-relaxed mt-1">{t}</p>;
      }
      const isHeader = t === t.toUpperCase() && t.length > 3 && /[A-Z]/.test(t);
      if (isHeader) {
        return <p key={i} className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wide mt-3 mb-0.5">{t}</p>;
      }
      return <p key={i} className="text-[11px] text-slate-600 leading-relaxed">{t}</p>;
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl flex flex-col h-full overflow-hidden hover:shadow-md hover:border-violet-200 transition-all duration-200">

      {/* Card header */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center space-x-2">
          <span className="w-6 h-6 rounded-lg bg-violet-100 border border-violet-200 text-[10px] font-extrabold text-violet-700 flex items-center justify-center">
            0{index + 1}
          </span>
          <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">
            {isLinkedIn ? 'LinkedIn Post' : 'Webhook Post'}
          </span>
        </div>
        <div className="flex items-center space-x-1.5">
          {posted && (
            <span className="flex items-center space-x-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              <FiCheck className="w-2.5 h-2.5" /><span>Posted</span>
            </span>
          )}
          {badge}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 overflow-y-auto max-h-[280px] space-y-0.5">
        {regenerating ? (
          <div className="flex flex-col items-center justify-center h-28 space-y-3">
            <div className="w-5 h-5 rounded-full border-2 border-t-violet-600 border-violet-200 animate-spin" />
            <span className="text-[11px] text-slate-400 font-medium">AI is regenerating this post...</span>
          </div>
        ) : (
          <>
            <h2 className="text-sm font-extrabold text-slate-900 mb-3 leading-snug">{blog.title}</h2>
            {renderContent(blog.content)}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/30">
        {isLinkedIn && onApprove ? (
          <div className="space-y-2">
            <div className="flex gap-2">
              <button onClick={onApprove} disabled={posting || posted || regenerating}
                className={`flex-1 flex items-center justify-center space-x-1.5 py-2 text-[10px] font-bold rounded-lg border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  posted
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-[#0A66C2] border-[#0A66C2] text-white hover:bg-[#004182]'
                }`}>
                {posting
                  ? <><div className="w-3 h-3 rounded-full border-2 border-t-white border-white/30 animate-spin" /><span>Posting...</span></>
                  : posted
                  ? <><FiCheck className="w-3 h-3" /><span>Posted to LinkedIn</span></>
                  : <><FiLinkedin className="w-3 h-3" /><span>Approve & Post</span></>
                }
              </button>
              {onRegenerate && (
                <button onClick={onRegenerate} disabled={posting || regenerating}
                  className="px-3 py-2 text-[10px] font-bold bg-white border border-slate-200 text-slate-500 hover:border-violet-300 hover:text-violet-700 rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1.5">
                  <FiRefreshCw className={`w-3 h-3 ${regenerating ? 'animate-spin' : ''}`} />
                  <span>Regenerate</span>
                </button>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-slate-400">{blog.content ? `${blog.content.length} chars` : ''}</span>
              <button onClick={copy}
                className={`flex items-center space-x-1 px-2.5 py-1 text-[9px] font-bold border rounded-lg cursor-pointer transition-all ${
                  copied ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-400 hover:text-violet-700 hover:border-violet-300'
                }`}>
                {copied ? <><FiCheck className="w-2.5 h-2.5" /><span>Copied</span></> : <><FiCopy className="w-2.5 h-2.5" /><span>Copy</span></>}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className="text-[9px] text-slate-400 font-medium">{blog.content ? `${blog.content.length} chars` : ''}</span>
            <button onClick={copy}
              className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold transition-all border rounded-lg cursor-pointer ${
                copied
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-500 hover:border-violet-300 hover:text-violet-700'
              }`}>
              {copied ? <><FiCheck className="w-3 h-3" /><span>Copied!</span></> : <><FiCopy className="w-3 h-3" /><span>Copy Post</span></>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogCard;
