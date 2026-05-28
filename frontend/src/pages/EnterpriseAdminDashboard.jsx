import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  FiLogOut, FiPlus, FiUsers, FiMail, FiMessageCircle,
  FiRefreshCw, FiToggleRight, FiToggleLeft, FiSave,
  FiSettings, FiChevronRight, FiX, FiEye, FiEyeOff, FiLink,
  FiActivity, FiCalendar, FiClock, FiTrendingUp,
  FiPhone, FiBriefcase
} from 'react-icons/fi';

const BASE_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000`;

const CARD_COLORS = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-cyan-500',
  'from-emerald-500 to-teal-500',
  'from-rose-500 to-pink-500',
  'from-amber-500 to-orange-500',
  'from-indigo-500 to-blue-600',
  'from-fuchsia-500 to-purple-500',
  'from-teal-500 to-emerald-600',
];
const getCardColor = (id) => CARD_COLORS[(id ?? 0) % CARD_COLORS.length];
const getInitials = (name) => (name || '?').split(/[\s_]/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

const SMTP_PRESETS = {
  GMAIL:   { label: 'Gmail',             host: 'smtp.gmail.com',           port: '587' },
  ZOHO:    { label: 'Zoho Mail',         host: 'smtp.zoho.in',             port: '587' },
  OUTLOOK: { label: 'Outlook / Hotmail', host: 'smtp-mail.outlook.com',    port: '587' },
  YAHOO:   { label: 'Yahoo Mail',        host: 'smtp.mail.yahoo.com',      port: '587' },
  CUSTOM:  { label: 'Custom SMTP',       host: '',                         port: '587' },
};

const detectSmtpPreset = (host = '') => {
  if (host.includes('gmail'))                                     return 'GMAIL';
  if (host.includes('zoho'))                                      return 'ZOHO';
  if (host.includes('outlook') || host.includes('hotmail') || host.includes('live')) return 'OUTLOOK';
  if (host.includes('yahoo'))                                     return 'YAHOO';
  if (host)                                                       return 'CUSTOM';
  return 'ZOHO';
};

const SIDEBAR = [
  { key: 'employees', label: 'Employees',   icon: FiUsers },
  { key: 'email',     label: 'Email Config', icon: FiMail },
  { key: 'whatsapp',  label: 'WhatsApp',     icon: FiMessageCircle },
  { key: 'settings',  label: 'Settings',     icon: FiSettings },
];

const EnterpriseAdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState('employees');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  // Employees list
  const [employees, setEmployees] = useState([]);
  const [fetchingEmployees, setFetchingEmployees] = useState(true);

  // Add Employee modal
  const [showAddEmployee, setShowAddEmployee]     = useState(false);
  const [empFirstName, setEmpFirstName]           = useState('');
  const [empLastName, setEmpLastName]             = useState('');
  const [empUsername, setEmpUsername]             = useState('');
  const [empEmail, setEmpEmail]                   = useState('');
  const [empPhone, setEmpPhone]                   = useState('');
  const [empDesignation, setEmpDesignation]       = useState('');
  const [empPassword, setEmpPassword]             = useState('');
  const [showSmtpPass, setShowSmtpPass] = useState(false);
  const [showApiKey, setShowApiKey]     = useState(false);
  const [showWaToken, setShowWaToken]   = useState(false);
  const [showEmpPass, setShowEmpPass]   = useState(false);

  const resetEmpForm = () => {
    setEmpFirstName(''); setEmpLastName(''); setEmpUsername('');
    setEmpEmail(''); setEmpPhone(''); setEmpDesignation(''); setEmpPassword('');
  };

  // Employee detail modal
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeStats, setEmployeeStats]       = useState(null);
  const [loadingStats, setLoadingStats]         = useState(false);
  const [statsTab, setStatsTab]                 = useState('overview');

  // Email config
  const [providerType, setProviderType]   = useState('SMTP');
  const [smtpPreset, setSmtpPreset]       = useState('ZOHO');
  const [smtpHost, setSmtpHost]           = useState('smtp.zoho.in');
  const [smtpPort, setSmtpPort]           = useState('587');
  const [smtpUsername, setSmtpUsername]   = useState('');
  const [smtpPassword, setSmtpPassword]   = useState('');
  const [senderEmail, setSenderEmail]     = useState('');
  const [apiKey, setApiKey]               = useState('');
  const [emailConfigured, setEmailConfigured] = useState(false);

  // WhatsApp config
  const [waAccessToken, setWaAccessToken]             = useState('');
  const [waPhoneNumberId, setWaPhoneNumberId]         = useState('');
  const [waBusinessAccountId, setWaBusinessAccountId] = useState('');
  const [waVerifyToken, setWaVerifyToken]             = useState('');
  const [waConfigured, setWaConfigured]               = useState(false);

  // Settings
  const [allowedEmployeesCount, setAllowedEmployeesCount] = useState(10);
  const [dailyAiGenerationLimit, setDailyAiGenerationLimit] = useState(100);
  const [currentEmployeeCount, setCurrentEmployeeCount]   = useState(0);

  const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 5000); };

  const fetchEmployees = async () => {
    setFetchingEmployees(true);
    try { const res = await axios.get(`${BASE_URL}/api/enterprise/employees`); setEmployees(res.data); }
    catch (err) { console.error('Failed to fetch employees:', err); }
    finally { setFetchingEmployees(false); }
  };

  const fetchEmailConfig = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/enterprise/email-config`);
      if (res.data.configured) {
        setEmailConfigured(true);
        const pType = res.data.providerType || 'SMTP';
        setProviderType(pType);
        const host = res.data.smtpHost || '';
        setSmtpHost(host);
        setSmtpPort(res.data.smtpPort?.toString() || '587');
        setSmtpUsername(res.data.smtpUsername || '');
        setSenderEmail(res.data.senderEmail || '');
        if (pType === 'SMTP') setSmtpPreset(detectSmtpPreset(host));
      }
    } catch (err) { console.error('Failed to fetch email config:', err); }
  };

  const fetchWhatsAppConfig = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/enterprise/whatsapp-config`);
      if (res.data.configured) {
        setWaConfigured(true);
        setWaPhoneNumberId(res.data.phoneNumberId || '');
        setWaBusinessAccountId(res.data.businessAccountId || '');
        setWaVerifyToken(res.data.verifyToken || '');
      }
    } catch (err) { console.error('Failed to fetch WhatsApp config:', err); }
  };

  const fetchSettings = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/enterprise/settings`);
      setAllowedEmployeesCount(res.data.allowedEmployeesCount ?? 10);
      setDailyAiGenerationLimit(res.data.dailyAiGenerationLimit ?? 100);
      setCurrentEmployeeCount(res.data.currentEmployeeCount ?? 0);
    } catch (err) { console.error('Failed to fetch settings:', err); }
  };

  const fetchEmployeeStats = async (empId) => {
    setLoadingStats(true);
    setEmployeeStats(null);
    try {
      const res = await axios.get(`${BASE_URL}/api/enterprise/employees/${empId}/stats`);
      setEmployeeStats(res.data);
    } catch (err) { console.error('Failed to fetch employee stats:', err); }
    finally { setLoadingStats(false); }
  };

  useEffect(() => { fetchEmployees(); fetchEmailConfig(); fetchWhatsAppConfig(); fetchSettings(); }, []);

  const handleRegisterEmployee = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await axios.post(`${BASE_URL}/api/auth/register-employee`, {
        username: empUsername, password: empPassword, email: empEmail,
        firstName: empFirstName, lastName: empLastName,
        phone: empPhone, designation: empDesignation,
      });
      showAlert('success', `Employee '${empUsername}' onboarded!`);
      resetEmpForm();
      setShowAddEmployee(false);
      fetchEmployees();
    } catch (err) { showAlert('error', err.response?.data?.message || 'Failed to onboard employee.'); }
    finally { setLoading(false); }
  };

  const handleSaveEmailConfig = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await axios.post(`${BASE_URL}/api/enterprise/email-config`, {
        providerType, senderEmail,
        smtpHost: providerType === 'SMTP' ? smtpHost : null,
        smtpPort: providerType === 'SMTP' ? parseInt(smtpPort) : null,
        smtpUsername: providerType === 'SMTP' ? smtpUsername : null,
        smtpPassword: providerType === 'SMTP' ? smtpPassword : null,
        apiKey: providerType !== 'SMTP' ? apiKey : null,
      });
      showAlert('success', 'Email configuration saved!'); setEmailConfigured(true); setSmtpPassword('');
    } catch (err) { showAlert('error', err.response?.data?.message || 'Failed to save email config.'); }
    finally { setLoading(false); }
  };

  const handleSaveWhatsAppConfig = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await axios.post(`${BASE_URL}/api/enterprise/whatsapp-config`, {
        accessToken: waAccessToken, phoneNumberId: waPhoneNumberId,
        businessAccountId: waBusinessAccountId, verifyToken: waVerifyToken,
      });
      showAlert('success', 'WhatsApp configuration saved!'); setWaConfigured(true); setWaAccessToken('');
    } catch (err) { showAlert('error', err.response?.data?.message || 'Failed to save WhatsApp config.'); }
    finally { setLoading(false); }
  };

  const toggleEmployee = async (emp) => {
    const action = emp.isActive ? 'deactivate' : 'activate';
    try { await axios.patch(`${BASE_URL}/api/enterprise/employees/${emp.id}/${action}`); fetchEmployees(); }
    catch { showAlert('error', `Failed to ${action} employee.`); }
  };

  const openEmployeeView = (emp) => {
    setSelectedEmployee(emp);
    setStatsTab('overview');
    fetchEmployeeStats(emp.id);
  };

  const SaveBtn = ({ label }) => (
    <button type="submit" disabled={loading}
      className="w-full py-3 bg-gradient-to-r from-violet-600 to-purple-700 text-white rounded-xl font-bold hover:brightness-110 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center space-x-2 shadow-lg shadow-violet-200 text-sm">
      <FiSave className="w-4 h-4" />
      <span>{loading ? 'Saving...' : label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#F8F7FF] text-slate-800 flex flex-col">

      {/* ── Header ── */}
      <header className="bg-white border-b border-slate-200/80 px-6 py-3.5 flex items-center justify-between z-20 flex-shrink-0 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center font-black text-white text-xs shadow-lg shadow-violet-200">EA</div>
          <div>
            <h1 className="text-sm font-extrabold tracking-tight text-slate-900 leading-none">AutoContent.AI</h1>
            <span className="text-[9px] text-violet-600 font-bold tracking-widest uppercase">Enterprise Admin Console</span>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <div className="text-[11px] font-semibold text-slate-500 flex items-center space-x-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
            <span className="w-3 h-3 rounded-full bg-violet-200 inline-block" />
            <span>{user?.tenantId} · {user?.username}</span>
          </div>
          <button onClick={logout} title="Logout"
            className="p-2 hover:bg-rose-50 hover:text-rose-600 border border-transparent hover:border-rose-200 rounded-xl transition-all cursor-pointer text-slate-400">
            <FiLogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">

        {/* ── Sidebar ── */}
        <aside className="w-52 bg-[#0D0B1E] border-r border-white/5 flex flex-col py-5 px-3 flex-shrink-0">
          <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest px-3 mb-3">Workspace</p>
          <nav className="space-y-0.5">
            {SIDEBAR.map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => setActiveSection(key)}
                className={`w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer text-left ${
                  activeSection === key
                    ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30'
                    : 'text-white/40 hover:text-white/80 hover:bg-white/5'
                }`}>
                <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{label}</span>
                {activeSection === key && <FiChevronRight className="w-3 h-3 ml-auto text-violet-400" />}
              </button>
            ))}
          </nav>

          {/* Employee stats footer */}
          <div className="mt-auto pt-4 border-t border-white/5 px-3 py-2 rounded-xl bg-violet-600/10 border border-violet-500/15">
            <p className="text-[9px] font-bold text-white/20 uppercase mb-1">Team</p>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-violet-300">
                {employees.filter(e => e.isActive).length} / {employees.length} active
              </span>
              <FiUsers className="w-3 h-3 text-violet-400" />
            </div>
          </div>
        </aside>

        {/* ── Main ── */}
        <main className="flex-1 overflow-auto p-6 md:p-8 text-left">

          {alert && (
            <div className={`mb-6 p-3 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              alert.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}>
              <span>{alert.message}</span>
              <button onClick={() => setAlert(null)} className="cursor-pointer ml-4 flex-shrink-0"><FiX className="w-3.5 h-3.5" /></button>
            </div>
          )}

          {/* ════ EMPLOYEES ════ */}
          {activeSection === 'employees' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900">Team Members</h2>
                  <p className="text-xs text-slate-500 mt-1">Manage employees and monitor their activity.</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button onClick={fetchEmployees} title="Refresh"
                    className="p-2.5 rounded-xl hover:bg-slate-100 transition-all text-slate-400 hover:text-violet-600 cursor-pointer border border-slate-200">
                    <FiRefreshCw className={`w-3.5 h-3.5 ${fetchingEmployees ? 'animate-spin' : ''}`} />
                  </button>
                  <button onClick={() => setShowAddEmployee(true)}
                    className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-purple-700 text-white rounded-xl text-xs font-bold hover:brightness-110 transition-all cursor-pointer shadow-lg shadow-violet-200">
                    <FiPlus className="w-3.5 h-3.5" />
                    <span>Add Employee</span>
                  </button>
                </div>
              </div>

              {/* Cards grid */}
              {fetchingEmployees ? (
                <div className="text-center py-20 text-slate-400 text-xs">Loading team members...</div>
              ) : employees.length === 0 ? (
                <div className="text-center py-24 flex flex-col items-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-violet-50 border border-violet-100 flex items-center justify-center">
                    <FiUsers className="w-5 h-5 text-violet-400" />
                  </div>
                  <p className="text-sm font-semibold text-slate-500">No employees yet</p>
                  <p className="text-xs text-slate-400">Click "Add Employee" to onboard your first team member.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {employees.map((emp) => {
                    const color = getCardColor(emp.id);
                    const fullName = [emp.firstName, emp.lastName].filter(Boolean).join(' ');
                    const initials = getInitials(fullName || emp.username);
                    return (
                      <div key={emp.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col">
                        <div className={`h-1.5 bg-gradient-to-r ${color}`} />
                        <div className="p-4 flex flex-col flex-1 space-y-3">

                          {/* Header row */}
                          <div className="flex items-start space-x-3">
                            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white font-black text-sm shadow-md flex-shrink-0`}>
                              {initials}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-extrabold text-slate-900 text-sm leading-tight truncate">
                                {fullName || emp.username}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate mt-0.5">@{emp.username}</div>
                            </div>
                            <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                              emp.isActive
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}>
                              {emp.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>

                          {/* Detail rows */}
                          <div className="space-y-1.5 text-[10px] text-slate-500">
                            {emp.email && (
                              <div className="flex items-center space-x-2">
                                <FiMail className="w-3 h-3 text-slate-300 flex-shrink-0" />
                                <span className="truncate">{emp.email}</span>
                              </div>
                            )}
                            {emp.phone && (
                              <div className="flex items-center space-x-2">
                                <FiPhone className="w-3 h-3 text-slate-300 flex-shrink-0" />
                                <span>{emp.phone}</span>
                              </div>
                            )}
                            {emp.designation && (
                              <div className="flex items-center space-x-2">
                                <FiBriefcase className="w-3 h-3 text-slate-300 flex-shrink-0" />
                                <span className="truncate">{emp.designation}</span>
                              </div>
                            )}
                          </div>

                          {/* Footer actions */}
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                            <button onClick={() => toggleEmployee(emp)}
                              className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition-all ${
                                emp.isActive
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700'
                                  : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700'
                              }`}>
                              {emp.isActive ? <FiToggleRight className="w-3 h-3" /> : <FiToggleLeft className="w-3 h-3" />}
                              <span>{emp.isActive ? 'Deactivate' : 'Activate'}</span>
                            </button>
                            <button onClick={() => openEmployeeView(emp)}
                              className="flex items-center space-x-1 px-3 py-1.5 bg-violet-50 border border-violet-200 text-violet-700 rounded-lg text-[10px] font-bold hover:bg-violet-100 transition-all cursor-pointer">
                              <FiEye className="w-3 h-3" />
                              <span>View</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ════ EMAIL CONFIG ════ */}
          {activeSection === 'email' && (
            <div className="space-y-6 max-w-2xl">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">Email Configuration</h2>
                <p className="text-xs text-slate-500 mt-1">Configure outbound email for automated outreach.</p>
              </div>
              <div className="bg-white border border-slate-200 shadow-sm p-6 rounded-2xl space-y-5">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-3 flex items-center space-x-2">
                  <FiMail className="text-violet-600 w-4 h-4" />
                  <span>Email Provider
                    {emailConfigured && <span className="ml-2 px-2 py-0.5 bg-emerald-100 border border-emerald-200 text-emerald-700 text-[9px] rounded-full font-bold">Saved</span>}
                  </span>
                </h3>
                <form onSubmit={handleSaveEmailConfig} className="space-y-4 text-xs font-medium">
                  {/* Provider selector */}
                  <div className="flex flex-col">
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-2">Email Provider</label>
                    <div className="grid grid-cols-3 gap-2">
                      {Object.entries(SMTP_PRESETS).map(([key, preset]) => (
                        <button key={key} type="button"
                          onClick={() => {
                            setProviderType('SMTP');
                            setSmtpPreset(key);
                            setSmtpHost(preset.host);
                            setSmtpPort(preset.port);
                          }}
                          className={`flex flex-col items-center justify-center px-2 py-2.5 rounded-xl border-2 text-[10px] font-bold transition-all cursor-pointer ${
                            providerType === 'SMTP' && smtpPreset === key
                              ? 'border-violet-500 bg-violet-50 text-violet-700'
                              : 'border-slate-200 bg-white text-slate-500 hover:border-violet-300 hover:text-violet-600'
                          }`}>
                          <span className="text-base mb-0.5">
                            {key === 'GMAIL' ? '📧' : key === 'ZOHO' ? '📮' : key === 'OUTLOOK' ? '💼' : key === 'YAHOO' ? '📬' : '⚙️'}
                          </span>
                          {preset.label}
                        </button>
                      ))}
                      {['AWS_SES', 'SENDGRID', 'RESEND'].map((p) => (
                        <button key={p} type="button"
                          onClick={() => { setProviderType(p); setSmtpPreset(''); }}
                          className={`flex flex-col items-center justify-center px-2 py-2.5 rounded-xl border-2 text-[10px] font-bold transition-all cursor-pointer ${
                            providerType === p
                              ? 'border-violet-500 bg-violet-50 text-violet-700'
                              : 'border-slate-200 bg-white text-slate-500 hover:border-violet-300 hover:text-violet-600'
                          }`}>
                          <span className="text-base mb-0.5">
                            {p === 'AWS_SES' ? '☁️' : p === 'SENDGRID' ? '📡' : '🚀'}
                          </span>
                          {p === 'AWS_SES' ? 'Amazon SES' : p === 'SENDGRID' ? 'SendGrid' : 'Resend AI'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-2">Sender Email</label>
                    <input type="email" required value={senderEmail} onChange={(e) => setSenderEmail(e.target.value)} placeholder="no-reply@domain.com" className="premium-input px-3 py-2.5" />
                  </div>

                  {providerType === 'SMTP' ? (
                    <div className="space-y-4 border-t border-slate-100 pt-4">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="flex flex-col col-span-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase mb-2">
                            SMTP Host
                            {smtpPreset !== 'CUSTOM' && <span className="ml-1.5 text-[9px] text-violet-500 font-semibold normal-case">auto-filled</span>}
                          </label>
                          <input
                            type="text"
                            value={smtpHost}
                            onChange={(e) => setSmtpHost(e.target.value)}
                            readOnly={smtpPreset !== 'CUSTOM'}
                            placeholder="smtp.example.com"
                            className={`premium-input px-3 py-2.5 ${smtpPreset !== 'CUSTOM' ? 'bg-slate-50 text-slate-500 cursor-default' : ''}`}
                          />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-bold text-slate-400 uppercase mb-2">
                            Port
                            {smtpPreset !== 'CUSTOM' && <span className="ml-1 text-[9px] text-violet-500 font-semibold normal-case">auto</span>}
                          </label>
                          <input
                            type="number"
                            value={smtpPort}
                            onChange={(e) => setSmtpPort(e.target.value)}
                            readOnly={smtpPreset !== 'CUSTOM'}
                            placeholder="587"
                            className={`premium-input px-3 py-2.5 ${smtpPreset !== 'CUSTOM' ? 'bg-slate-50 text-slate-500 cursor-default' : ''}`}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col">
                          <label className="text-[10px] font-bold text-slate-400 uppercase mb-2">SMTP Username</label>
                          <input type="text" value={smtpUsername} onChange={(e) => setSmtpUsername(e.target.value)} placeholder="user@domain.com" className="premium-input px-3 py-2.5" />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-bold text-slate-400 uppercase mb-2">SMTP Password</label>
                          <div className="relative">
                            <input type={showSmtpPass ? 'text' : 'password'} value={smtpPassword} onChange={(e) => setSmtpPassword(e.target.value)} placeholder={emailConfigured ? '(unchanged)' : '••••••••'} className="premium-input px-3 py-2.5 pr-10" />
                            <button type="button" onClick={() => setShowSmtpPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-600 transition-colors cursor-pointer">
                              {showSmtpPass ? <FiEyeOff className="w-3.5 h-3.5" /> : <FiEye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col border-t border-slate-100 pt-4">
                      <label className="text-[10px] font-bold text-slate-400 uppercase mb-2">API Key</label>
                      <div className="relative">
                        <input type={showApiKey ? 'text' : 'password'} value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder={emailConfigured ? '(unchanged)' : 'sk-••••••••'} className="premium-input px-3 py-2.5 pr-10" />
                        <button type="button" onClick={() => setShowApiKey(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-600 transition-colors cursor-pointer">
                          {showApiKey ? <FiEyeOff className="w-3.5 h-3.5" /> : <FiEye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  )}
                  <SaveBtn label="Save Email Configuration" />
                </form>
              </div>
            </div>
          )}

          {/* ════ WHATSAPP ════ */}
          {activeSection === 'whatsapp' && (
            <div className="space-y-6 max-w-2xl">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">WhatsApp Setup</h2>
                <p className="text-xs text-slate-500 mt-1">Connect WhatsApp Cloud API for automated messaging.</p>
              </div>
              <div className="bg-white border border-slate-200 shadow-sm p-6 rounded-2xl space-y-5">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-3 flex items-center space-x-2">
                  <FiMessageCircle className="text-violet-600 w-4 h-4" />
                  <span>WhatsApp Cloud API
                    {waConfigured && <span className="ml-2 px-2 py-0.5 bg-emerald-100 border border-emerald-200 text-emerald-700 text-[9px] rounded-full font-bold">Saved</span>}
                  </span>
                </h3>
                <form onSubmit={handleSaveWhatsAppConfig} className="space-y-4 text-xs font-medium">
                  <div className="flex flex-col">
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-2">Access Token</label>
                    <div className="relative">
                      <input type={showWaToken ? 'text' : 'password'} value={waAccessToken} onChange={(e) => setWaAccessToken(e.target.value)} placeholder={waConfigured ? '(unchanged — enter new token to update)' : 'EAAxxxxx...'} className="premium-input px-3 py-2.5 pr-10" />
                      <button type="button" onClick={() => setShowWaToken(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-600 transition-colors cursor-pointer">
                        {showWaToken ? <FiEyeOff className="w-3.5 h-3.5" /> : <FiEye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label className="text-[10px] font-bold text-slate-400 uppercase mb-2">Phone Number ID</label>
                      <input type="text" required={!waConfigured} value={waPhoneNumberId} onChange={(e) => setWaPhoneNumberId(e.target.value)} placeholder="1234567890" className="premium-input px-3 py-2.5" />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[10px] font-bold text-slate-400 uppercase mb-2">Business Account ID</label>
                      <input type="text" required={!waConfigured} value={waBusinessAccountId} onChange={(e) => setWaBusinessAccountId(e.target.value)} placeholder="9876543210" className="premium-input px-3 py-2.5" />
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-2">Webhook Verify Token</label>
                    <input type="text" required={!waConfigured} value={waVerifyToken} onChange={(e) => setWaVerifyToken(e.target.value)} placeholder="my-custom-verify-token" className="premium-input px-3 py-2.5" />
                  </div>
                  <SaveBtn label="Save WhatsApp Configuration" />
                </form>
              </div>
            </div>
          )}

          {/* ════ SETTINGS ════ */}
          {activeSection === 'settings' && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">Enterprise Settings</h2>
                <p className="text-xs text-slate-500 mt-1">Resource limits configured by your SuperAdmin.</p>
              </div>

              {/* SuperAdmin notice */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-3">
                <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <FiSettings className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-amber-800">Limits are managed by SuperAdmin</p>
                  <p className="text-[11px] text-amber-600 mt-0.5 leading-relaxed">
                    Employee and AI generation quotas are set by your platform administrator. Contact your SuperAdmin to request a limit change.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
                {/* Current usage */}
                <div className="px-6 py-4 border-b border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Current Usage</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600 flex items-center space-x-2">
                      <FiUsers className="w-3.5 h-3.5 text-violet-400" />
                      <span>Active Employees</span>
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-black text-violet-700">{currentEmployeeCount}</span>
                      <span className="text-xs text-slate-400 font-semibold">/ {allowedEmployeesCount} allowed</span>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    {(() => {
                      const pct = allowedEmployeesCount > 0 ? Math.min(100, Math.round((currentEmployeeCount / allowedEmployeesCount) * 100)) : 0;
                      return (
                        <div className={`h-full rounded-full transition-all ${pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          style={{ width: `${pct}%` }} />
                      );
                    })()}
                  </div>
                </div>

                {/* Limit display rows */}
                <div className="divide-y divide-slate-50">
                  {[
                    {
                      label: 'Max Allowed Employees',
                      value: allowedEmployeesCount,
                      subtext: 'Maximum team members in this workspace',
                      icon: FiUsers,
                      iconBg: 'bg-violet-50',
                      iconColor: 'text-violet-500',
                      valueColor: 'text-violet-700',
                    },
                    {
                      label: 'Daily AI Generation Limit',
                      value: dailyAiGenerationLimit,
                      subtext: 'Max AI content generations per employee per day',
                      icon: FiActivity,
                      iconBg: 'bg-indigo-50',
                      iconColor: 'text-indigo-500',
                      valueColor: 'text-indigo-700',
                    },
                  ].map(({ label, value, subtext, icon: Icon, iconBg, iconColor, valueColor }) => (
                    <div key={label} className="flex items-center justify-between px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
                          <Icon className={`w-3.5 h-3.5 ${iconColor}`} />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-700">{label}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{subtext}</div>
                        </div>
                      </div>
                      <div className={`text-2xl font-black ${valueColor}`}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ── Employee Detail Modal ── */}
      {selectedEmployee && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
            {(() => {
              const emp = selectedEmployee;
              const color = getCardColor(emp.id);
              const initials = getInitials(emp.username);
              const isAdmin = emp.role === 'ROLE_ENTERPRISE_ADMIN';
              return (
                <>
                  <div className={`h-2 bg-gradient-to-r ${color} rounded-t-2xl flex-shrink-0`} />

                  {/* Modal header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 flex-shrink-0">
                    <div className="flex items-center space-x-3">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white font-black text-sm shadow-md`}>
                        {initials}
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">{emp.username}</h3>
                        <div className="flex items-center space-x-2 mt-0.5">
                          <span className="text-[10px] text-slate-400">{emp.email || '—'}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                            isAdmin ? 'bg-violet-50 border-violet-200 text-violet-700' : 'bg-blue-50 border-blue-200 text-blue-700'
                          }`}>
                            {isAdmin ? 'Admin' : 'Employee'}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                            emp.isActive ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'
                          }`}>
                            {emp.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => setSelectedEmployee(null)}
                      className="p-2 text-slate-400 hover:text-slate-700 cursor-pointer rounded-lg hover:bg-slate-100">
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Tab bar */}
                  <div className="flex border-b border-slate-100 px-6 flex-shrink-0">
                    {[
                      { key: 'overview', label: 'Overview' },
                      { key: 'daywise',  label: 'Day-wise' },
                      { key: 'linkedin', label: 'LinkedIn IDs' },
                    ].map(({ key, label }) => (
                      <button key={key} onClick={() => setStatsTab(key)}
                        className={`px-4 py-2.5 text-[11px] font-bold border-b-2 transition-all cursor-pointer ${
                          statsTab === key
                            ? 'border-violet-500 text-violet-700'
                            : 'border-transparent text-slate-400 hover:text-slate-600'
                        }`}>
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Stats + history */}
                  <div className="overflow-y-auto flex-1 p-6 space-y-5">
                    {loadingStats ? (
                      <div className="py-10 text-center text-slate-400 text-xs flex flex-col items-center space-y-2">
                        <FiActivity className="w-5 h-5 animate-pulse text-violet-400" />
                        <span>Loading activity data...</span>
                      </div>
                    ) : employeeStats ? (
                      <>
                        {/* ── OVERVIEW TAB ── */}
                        {statsTab === 'overview' && (
                          <>
                            <div>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-3">Content Activity</p>
                              <div className="grid grid-cols-3 gap-3">
                                {[
                                  { label: 'Total',     value: employeeStats.totalGenerations, icon: FiTrendingUp, color: 'text-violet-600' },
                                  { label: 'Today',     value: employeeStats.todayGenerations,  icon: FiClock,      color: 'text-blue-600' },
                                  { label: 'This Week', value: employeeStats.weekGenerations,   icon: FiCalendar,   color: 'text-emerald-600' },
                                ].map(({ label, value, icon: Icon, color: c }) => (
                                  <div key={label} className="bg-slate-50 border border-slate-100 rounded-xl px-3 py-3 text-center">
                                    <Icon className={`w-4 h-4 mx-auto mb-1 ${c}`} />
                                    <div className={`text-xl font-black ${c}`}>{value}</div>
                                    <div className="text-[9px] text-slate-400 font-semibold mt-0.5">{label}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-3">Recent Generations</p>
                              {!employeeStats.recentHistory?.length ? (
                                <div className="text-center py-6 text-slate-400 text-xs">No generation history yet.</div>
                              ) : (
                                <div className="space-y-2">
                                  {employeeStats.recentHistory.map((entry) => (
                                    <div key={entry.id} className="flex items-center justify-between py-2.5 px-3 bg-slate-50 border border-slate-100 rounded-xl hover:border-violet-100 transition-colors">
                                      <div className="min-w-0 flex-1">
                                        <div className="text-xs font-semibold text-slate-800 truncate">{entry.topic}</div>
                                        <div className="text-[9px] text-slate-400 mt-0.5">
                                          {new Date(entry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                          {' · '}
                                          {new Date(entry.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                      </div>
                                      <span className="ml-3 flex-shrink-0 px-2 py-0.5 bg-violet-50 border border-violet-100 text-violet-600 text-[9px] font-bold rounded-full">
                                        {entry.postsCount} posts
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </>
                        )}

                        {/* ── DAY-WISE TAB ── */}
                        {statsTab === 'daywise' && (() => {
                          const days = employeeStats.dailyBreakdown || [];
                          const maxCount = Math.max(...days.map(d => d.count), 1);
                          return (
                            <div>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-4">Last 7 Days — Post Activity</p>
                              <div className="flex items-end justify-between space-x-2 h-32">
                                {days.map((d) => {
                                  const pct = Math.round((d.count / maxCount) * 100);
                                  const label = new Date(d.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
                                  return (
                                    <div key={d.date} className="flex-1 flex flex-col items-center space-y-1">
                                      <span className="text-[9px] font-bold text-violet-600">{d.count > 0 ? d.count : ''}</span>
                                      <div className="w-full flex flex-col justify-end" style={{ height: '80px' }}>
                                        <div
                                          className={`w-full rounded-t-md transition-all ${d.count > 0 ? 'bg-gradient-to-t from-violet-600 to-purple-400' : 'bg-slate-100'}`}
                                          style={{ height: `${Math.max(pct, d.count > 0 ? 8 : 4)}%` }}
                                        />
                                      </div>
                                      <span className="text-[8px] text-slate-400 font-semibold text-center leading-tight">{label}</span>
                                    </div>
                                  );
                                })}
                              </div>
                              <div className="mt-4 grid grid-cols-2 gap-3">
                                <div className="bg-violet-50 border border-violet-100 rounded-xl p-3 text-center">
                                  <div className="text-lg font-black text-violet-700">{days.reduce((s, d) => s + d.count, 0)}</div>
                                  <div className="text-[9px] text-slate-400 font-semibold mt-0.5">Total (7 days)</div>
                                </div>
                                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                                  <div className="text-lg font-black text-slate-700">{Math.max(...days.map(d => d.count))}</div>
                                  <div className="text-[9px] text-slate-400 font-semibold mt-0.5">Best Day</div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                        {/* ── LINKEDIN IDs TAB ── */}
                        {statsTab === 'linkedin' && (
                          <div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-3">Connected LinkedIn Accounts</p>
                            {!employeeStats.linkedInProfiles?.length ? (
                              <div className="text-center py-10 space-y-2">
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
                                  <FiLink className="w-4 h-4 text-slate-400" />
                                </div>
                                <p className="text-xs text-slate-400">No LinkedIn account connected yet.</p>
                                <p className="text-[10px] text-slate-300">Employee needs to connect LinkedIn from their dashboard.</p>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {employeeStats.linkedInProfiles.map((profile, i) => (
                                  <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center space-x-4 hover:border-violet-200 transition-colors">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center flex-shrink-0">
                                      <span className="text-white font-black text-xs">in</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="text-xs font-bold text-slate-800 truncate">LinkedIn Profile</div>
                                      <div className="text-[10px] text-slate-400 mt-0.5 font-mono truncate">{profile.profileId}</div>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                      <div className="text-lg font-black text-blue-700">{profile.totalPosts}</div>
                                      <div className="text-[9px] text-slate-400 font-semibold">total posts</div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-10 text-slate-400 text-xs">Failed to load activity data.</div>
                    )}
                  </div>

                  {/* Modal footer */}
                  <div className="px-6 py-4 border-t border-slate-100 flex-shrink-0">
                    <button onClick={() => { toggleEmployee(emp); setSelectedEmployee({ ...emp, isActive: !emp.isActive }); }}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
                        emp.isActive
                          ? 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                          : 'bg-emerald-50 border border-emerald-200 text-emerald-600 hover:bg-emerald-100'
                      }`}>
                      {emp.isActive ? <FiToggleRight className="w-3.5 h-3.5" /> : <FiToggleLeft className="w-3.5 h-3.5" />}
                      <span>{emp.isActive ? 'Deactivate Employee' : 'Activate Employee'}</span>
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* ── Add Employee Modal ── */}
      {showAddEmployee && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[92vh]">
            <div className="h-1.5 bg-gradient-to-r from-violet-500 to-purple-600 rounded-t-2xl flex-shrink-0" />

            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 flex-shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shadow-md">
                  <FiPlus className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Add Employee</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Fill in employee details to onboard</p>
                </div>
              </div>
              <button onClick={() => { setShowAddEmployee(false); resetEmpForm(); }}
                className="p-2 text-slate-400 hover:text-slate-700 cursor-pointer rounded-lg hover:bg-slate-100">
                <FiX className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleRegisterEmployee} className="overflow-y-auto flex-1 p-6 space-y-4">

              {/* Name row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col">
                  <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">First Name <span className="text-rose-400">*</span></label>
                  <input type="text" required value={empFirstName} onChange={e => setEmpFirstName(e.target.value)}
                    placeholder="John" className="premium-input px-3 py-2.5 text-xs" />
                </div>
                <div className="flex flex-col">
                  <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Last Name <span className="text-rose-400">*</span></label>
                  <input type="text" required value={empLastName} onChange={e => setEmpLastName(e.target.value)}
                    placeholder="Doe" className="premium-input px-3 py-2.5 text-xs" />
                </div>
              </div>

              {/* Username */}
              <div className="flex flex-col">
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Username <span className="text-rose-400">*</span></label>
                <input type="text" required value={empUsername} onChange={e => setEmpUsername(e.target.value)}
                  placeholder="e.g. john_doe" className="premium-input px-3 py-2.5 text-xs" />
              </div>

              {/* Email + Phone */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col">
                  <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Email <span className="text-rose-400">*</span></label>
                  <input type="email" required value={empEmail} onChange={e => setEmpEmail(e.target.value)}
                    placeholder="john@company.com" className="premium-input px-3 py-2.5 text-xs" />
                </div>
                <div className="flex flex-col">
                  <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Contact No. <span className="text-rose-400">*</span></label>
                  <input type="tel" required value={empPhone} onChange={e => setEmpPhone(e.target.value)}
                    placeholder="+91 9876543210" className="premium-input px-3 py-2.5 text-xs" />
                </div>
              </div>

              {/* Designation */}
              <div className="flex flex-col">
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Designation <span className="text-rose-400">*</span></label>
                <input type="text" required value={empDesignation} onChange={e => setEmpDesignation(e.target.value)}
                  placeholder="e.g. Marketing Manager" className="premium-input px-3 py-2.5 text-xs" />
              </div>

              {/* Password */}
              <div className="flex flex-col">
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">Password <span className="text-rose-400">*</span></label>
                <div className="relative">
                  <input type={showEmpPass ? 'text' : 'password'} required value={empPassword} onChange={e => setEmpPassword(e.target.value)}
                    placeholder="••••••••" className="premium-input px-3 py-2.5 pr-10 text-xs" />
                  <button type="button" onClick={() => setShowEmpPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-600 transition-colors cursor-pointer">
                    {showEmpPass ? <FiEyeOff className="w-3.5 h-3.5" /> : <FiEye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <div className="pt-2">
                <button type="submit" disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-violet-600 to-purple-700 text-white rounded-xl font-bold hover:brightness-110 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center space-x-2 shadow-lg shadow-violet-200 text-sm">
                  <FiPlus className="w-4 h-4" />
                  <span>{loading ? 'Registering...' : 'Register Employee'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default EnterpriseAdminDashboard;
