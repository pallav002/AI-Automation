import React, { useState, useEffect } from 'react';
import { fetchHealthStatus, triggerContentGeneration, getLinkedInLoginUrl, disconnectLinkedIn } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import FileUpload from '../components/FileUpload';
import BlogCard from '../components/BlogCard';
import StatusCard from '../components/StatusCard';
import { FiSend, FiMail, FiCheck, FiCopy, FiInfo, FiLayers, FiFileText, FiLinkedin } from 'react-icons/fi';

/**
 * Main simplified dashboard screen coordinating form state, validations, parallel API triggers,
 * loading micro-steppers, and display of generated content and real-time syndication statuses.
 */
const Dashboard = () => {
  // Input fields state
  const [topic, setTopic] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [contextText, setContextText] = useState('');
  
  // App UI states
  const [apiHealth, setApiHealth] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [activeTab, setActiveTab] = useState('blogs'); // blogs, email
  const [results, setResults] = useState(null);
  const [alert, setAlert] = useState(null); // { type, message }
  const [isCopiedEmail, setIsCopiedEmail] = useState(false);

  // Load API Health parameters on mounting
  useEffect(() => {
    const getTelemetry = async () => {
      try {
        const health = await fetchHealthStatus();
        setApiHealth(health);
      } catch (err) {
        console.error('Failed to contact backend health status endpoint:', err);
        setAlert({
          type: 'error',
          message: 'Unable to connect to backend server. Please verify uvicorn is running on http://localhost:8000',
        });
      }
    };
    getTelemetry();
  }, []);

  const handleTextExtracted = (text, filename) => {
    setContextText(text);
    setAlert({
      type: 'success',
      message: `Successfully extracted context from file '${filename}'!`,
    });
  };

  const handleClearFile = () => {
    setContextText('');
  };

  const copyEmailToClipboard = async () => {
    if (!results?.email) return;
    try {
      await navigator.clipboard.writeText(`Subject: ${results.email.subject}\n\n${results.email.body}`);
      setIsCopiedEmail(true);
      setTimeout(() => setIsCopiedEmail(false), 2000);
    } catch (err) {
      console.error('Clipboard copy failed:', err);
    }
  };

  const handleConnectLinkedIn = () => {
    const width = 600;
    const height = 650;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    
    const popup = window.open(
      getLinkedInLoginUrl(),
      'linkedin-oauth-popup',
      `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes`
    );
    
    if (!popup) {
      setAlert({
        type: 'error',
        message: 'Popup blocker prevented opening LinkedIn Connection. Please enable popups in your browser.',
      });
      return;
    }
    
    // Watch for successful authentication message dispatched from pop-up window
    const handleMessage = async (event) => {
      if (event.data?.type === 'LINKEDIN_AUTH_SUCCESS') {
        window.removeEventListener('message', handleMessage);
        setAlert({
          type: 'success',
          message: 'LinkedIn account connected successfully via OAuth 2.0!',
        });
        // Refresh telemetry details immediately
        try {
          const health = await fetchHealthStatus();
          setApiHealth(health);
        } catch (err) {
          console.error('Failed to update config health status:', err);
        }
      }
    };
    
    window.addEventListener('message', handleMessage);
  };

  const handleDisconnectLinkedIn = async () => {
    try {
      await disconnectLinkedIn();
      
      // Force logout by opening LinkedIn's logout page.
      // We keep it open so the user can see LinkedIn's "Sign Out" confirmation button and click it!
      const logoutWindow = window.open(
        'https://www.linkedin.com/m/logout',
        'linkedin-logout-popup',
        'width=500,height=450,left=100,top=100,status=no,resizable=yes'
      );

      setAlert({
        type: 'success',
        message: 'LinkedIn session cleared from AutoContent.AI! Please click "Sign out" in the small popup window to completely log out of your browser.',
      });
      
      const health = await fetchHealthStatus();
      setApiHealth(health);
    } catch (err) {
      console.error('Failed to disconnect LinkedIn:', err);
      setAlert({
        type: 'error',
        message: 'Failed to disconnect LinkedIn account. Please try again.',
      });
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();

    // Validations
    if (!topic.trim() || topic.trim().length < 3) {
      setAlert({ type: 'error', message: 'Topic/Prompt must be at least 3 characters long.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!recipientEmail.trim() || !emailRegex.test(recipientEmail.trim())) {
      setAlert({ type: 'error', message: 'Please enter a valid recipient email address.' });
      return;
    }

    setIsLoading(true);
    setResults(null);
    
    // Simulate multi-phase stepper loaders for high-end SaaS feel
    setLoadingStep('Phase 1/2: Contacting Gemini AI to write custom blog and email structures...');
    
    try {
      const payloadTimer = setTimeout(() => {
        setLoadingStep('Phase 2/2: Launching parallel publishing to LinkedIn, Webhook API, and Zoho SMTP servers...');
      }, 7000);

      const response = await triggerContentGeneration(topic, recipientEmail, contextText);
      clearTimeout(payloadTimer);

      setResults(response);

      setAlert({
        type: 'success',
        message: 'AI Content generated and automation pipelines triggered successfully!',
      });
    } catch (err) {
      console.error('Generation pipeline failed:', err);
      const serverError = err.response?.data?.detail || err.message || 'Workflow execution failed.';
      setAlert({
        type: 'error',
        message: `Pipeline execution failed: ${serverError}`,
      });
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const applyDemoTemplate = (demoTopic) => {
    setTopic(demoTopic);
    setRecipientEmail('recipient@example.com');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#08090b] text-[#f1f5f9] bg-[radial-gradient(circle_at_50%_30%,rgba(20,184,166,0.05)_0%,transparent_60%),radial-gradient(circle_at_10%_20%,rgba(6,182,212,0.03)_0%,transparent_40%),radial-gradient(circle_at_90%_80%,rgba(16,185,129,0.03)_0%,transparent_40%)] bg-fixed">
      {/* Top Navigation */}
      <Navbar apiHealth={apiHealth} />

      <div className="flex flex-1">
        {/* Left Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8 overflow-y-auto">
          
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between text-left space-y-4 md:space-y-0">
            <div>
              <h2 className="text-2xl font-extrabold text-white tracking-tight sm:text-3xl">AI Publishing Automation</h2>
              <p className="text-slate-400 text-xs sm:text-sm font-medium mt-1">
                Draft professional blogs and customer outreach emails concurrently, distributing them to channels in one click.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Config Form Panel */}
            <section className="lg:col-span-4 space-y-6">
              <div className="bg-[#101114]/85 border border-teal-500/10 shadow-2xl p-6 rounded-2xl text-left space-y-5 transition-all duration-300">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800/60 pb-3 flex items-center space-x-2">
                  <FiLayers className="text-teal-400 w-4 h-4" />
                  <span>Pipeline Configurations</span>
                </h3>

                <form onSubmit={handleGenerate} className="space-y-5">
                  {/* Topic / Prompt input */}
                  <div className="flex flex-col">
                    <label className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-2">Topic or Prompt Description</label>
                    <textarea
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="e.g. Artificial Intelligence agents in web development, cybersecurity benchmarks for 2026..."
                      rows={4}
                      className="premium-input px-4 py-3 text-xs sm:text-sm placeholder-slate-500/80 resize-none font-medium w-full"
                    />
                  </div>
 
                  {/* Recipient email input */}
                  <div className="flex flex-col">
                    <label className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-2">Recipient Email Address</label>
                    <input
                      type="email"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      placeholder="recipient@domain.com"
                      className="premium-input px-4 py-3 text-xs sm:text-sm placeholder-slate-500/80 font-medium w-full"
                    />
                  </div>

                  {/* Attachment parser upload area */}
                  <FileUpload onTextExtracted={handleTextExtracted} onClear={handleClearFile} />

                  {/* LinkedIn Connection Status/Button */}
                  <div className="bg-[#16181c]/55 backdrop-blur-[12px] border border-white/5 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">LinkedIn Integration</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                        apiHealth?.linkedin_connected
                          ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
                          : 'bg-rose-950/40 border-rose-500/20 text-rose-400'
                      }`}>
                        {apiHealth?.linkedin_connected ? 'Connected' : 'Disconnected'}
                      </span>
                    </div>
                    
                    {!apiHealth?.linkedin_connected ? (
                      <button
                        type="button"
                        onClick={handleConnectLinkedIn}
                        className="w-full py-2 bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white rounded-lg text-xs font-bold transition-all shadow-[0_0_15px_rgba(14,165,233,0.15)] flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <FiLinkedin className="w-3.5 h-3.5" />
                        <span>Connect LinkedIn Account</span>
                      </button>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="text-[10px] text-emerald-400/90 font-medium flex items-center space-x-1.5">
                          <FiCheck className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>Connected! Blogs will publish automatically.</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleDisconnectLinkedIn}
                          className="w-full py-1.5 bg-rose-950/30 hover:bg-rose-900/30 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 rounded-lg text-[10px] font-semibold transition-all flex items-center justify-center space-x-1 cursor-pointer"
                        >
                          <span>Disconnect & Change Account</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Execution button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 rounded-xl text-xs sm:text-sm font-bold text-white glow-btn flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <FiSend className="w-4 h-4" />
                    <span>Generate & Distribute Outlines</span>
                  </button>
                </form>

                {/* Sandboxed Demo Templates */}
                <div className="pt-4 border-t border-slate-800/60 space-y-3">
                  <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase flex items-center space-x-1">
                    <FiInfo className="w-3 h-3 text-teal-400" />
                    <span>Quickstart Demo Prompts</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => applyDemoTemplate('Generative AI Moats in Corporate Legal Workflows')}
                      className="px-2.5 py-1 text-[10px] bg-slate-900 border border-slate-800 text-slate-300 rounded-lg hover:border-teal-500 transition-colors cursor-pointer"
                    >
                      Legal AI Moats
                    </button>
                    <button
                      onClick={() => applyDemoTemplate('Cybersecurity Resilience with Zero-Trust Frameworks')}
                      className="px-2.5 py-1 text-[10px] bg-slate-900 border border-slate-800 text-slate-300 rounded-lg hover:border-teal-500 transition-colors cursor-pointer"
                    >
                      Zero-Trust Security
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Content Results & Distribution Telemetry Panel */}
            <section className="lg:col-span-8 space-y-6">
              {/* Loader screen */}
              {isLoading && (
                <div className="bg-[#101114]/85 border border-teal-500/10 shadow-2xl p-8 rounded-2xl">
                  <Loader message={loadingStep} />
                </div>
              )}

              {/* Awaiting initial action empty state */}
              {!isLoading && !results && (
                <div className="bg-[#101114]/85 border border-teal-500/10 shadow-2xl p-16 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-900/60 border border-slate-800/60 flex items-center justify-center text-slate-500 shadow-inner">
                    <FiLayers className="w-8 h-8 animate-pulse text-teal-400" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-white">Pipeline Execution Screen</h3>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                      Supply a campaign topic and target email above. The AI engine will write content while mailing Zoho SMTP and publishing to webhooks.
                    </p>
                  </div>
                </div>
              )}

              {/* Complete results dashboard */}
              {!isLoading && results && (
                <div className="space-y-6">
                  {/* Phase 1: Automation Distribution Telemetry */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-slate-400/90 uppercase tracking-wider text-left">Pipeline Automation Telemetry</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <StatusCard
                        title="LinkedIn Post 1"
                        status={results.automations.linkedin_post_1.status}
                        message={results.automations.linkedin_post_1.message}
                        details={results.automations.linkedin_post_1.details}
                      />
                      <StatusCard
                        title="LinkedIn Post 2"
                        status={results.automations.linkedin_post_2.status}
                        message={results.automations.linkedin_post_2.message}
                        details={results.automations.linkedin_post_2.details}
                      />
                      <StatusCard
                        title="External Webhook"
                        status={results.automations.external_api.status}
                        message={results.automations.external_api.message}
                        details={results.automations.external_api.details}
                      />
                      <StatusCard
                        title="Zoho SMTP Email"
                        status={results.automations.zoho_email.status}
                        message={results.automations.zoho_email.message}
                        details={results.automations.zoho_email.details}
                      />
                    </div>
                  </div>

                  {/* Results preview and tabs */}
                  <div className="bg-[#101114]/85 border border-teal-500/10 shadow-2xl rounded-2xl overflow-hidden">
                    {/* Upper tab selectors */}
                    <div className="bg-slate-950/40 border-b border-slate-800/40 p-4 flex items-center justify-between">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setActiveTab('blogs')}
                          className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                            activeTab === 'blogs'
                              ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 border-teal-500/20 text-white shadow-[0_0_15px_rgba(20,184,166,0.25)]'
                              : 'text-slate-400 border-transparent hover:text-white'
                          }`}
                        >
                          <FiFileText className="w-3.5 h-3.5" />
                          <span>Generated Blog Posts</span>
                        </button>
                        <button
                          onClick={() => setActiveTab('email')}
                          className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                            activeTab === 'email'
                              ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 border-teal-500/20 text-white shadow-[0_0_15px_rgba(20,184,166,0.25)]'
                              : 'text-slate-400 border-transparent hover:text-white'
                          }`}
                        >
                          <FiMail className="w-3.5 h-3.5" />
                          <span>Customer Outreach Email</span>
                        </button>
                      </div>
                    </div>

                    {/* Tab contents */}
                    <div className="p-6">
                      {activeTab === 'blogs' && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {results.blogs.map((blog, idx) => (
                            <BlogCard key={idx} blog={blog} index={idx} />
                          ))}
                        </div>
                      )}

                      {activeTab === 'email' && (
                        <div className="bg-[#16181c]/55 backdrop-blur-[12px] border border-white/4 shadow-lg hover:border-teal-500/25 hover:bg-[#16181c]/75 hover:shadow-[0_0_30px_rgba(20,184,166,0.1)] hover:-translate-y-0.5 transition-all duration-300 p-6 rounded-xl flex flex-col text-left space-y-4 relative overflow-hidden">
                          {/* Accent glow orb */}
                          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-teal-500/5 to-transparent rounded-full pointer-events-none" />

                          {/* Email Headers preview */}
                          <div className="border-b border-slate-800/30 pb-4 space-y-2">
                            <div className="flex items-center space-x-2 text-xs">
                              <span className="text-slate-500 font-bold uppercase tracking-wide w-16">Subject:</span>
                              <span className="text-white font-extrabold">{results.email.subject}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-xs">
                              <span className="text-slate-500 font-bold uppercase tracking-wide w-16">To:</span>
                              <span className="text-teal-400 font-bold">{recipientEmail}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-xs">
                              <span className="text-slate-500 font-bold uppercase tracking-wide w-16">Server:</span>
                              <span className="text-slate-400 font-medium">Zoho SMTP ({apiHealth?.zoho_configured ? 'SMTP Active' : 'Sandbox Fallback Mode'})</span>
                            </div>
                          </div>

                          {/* Email Body preview */}
                          <div className="bg-slate-955/40 border border-slate-900/60 rounded-xl p-5 max-h-[300px] overflow-y-auto scrollbar-thin">
                            <p className="text-xs font-medium text-slate-300 whitespace-pre-line leading-relaxed">
                              {results.email.body}
                            </p>
                          </div>

                          {/* Action footer */}
                          <div className="flex justify-end">
                            <button
                              onClick={copyEmailToClipboard}
                              className={`flex items-center space-x-1.5 px-4 py-2 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                isCopiedEmail
                                  ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400'
                                  : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/40'
                              }`}
                            >
                              {isCopiedEmail ? (
                                <>
                                  <FiCheck className="w-3.5 h-3.5" />
                                  <span>Copied Subject & Body!</span>
                                </>
                              ) : (
                                <>
                                  <FiCopy className="w-3.5 h-3.5" />
                                  <span>Copy Email Details</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>

        </main>
      </div>

      {/* Slide-in alerts */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;
