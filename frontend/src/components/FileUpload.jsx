import React, { useState, useRef } from 'react';
import { FiUploadCloud, FiFile, FiCheck, FiX, FiLoader, FiAlertCircle } from 'react-icons/fi';
import { uploadFilePayload } from '../services/api';

/**
 * FileUpload provides an interactive drag-and-drop workspace where users can upload
 * txt, pdf, and docx files. It immediately uploads to /upload-file to parse text
 * and provides state telemetry to the dashboard form.
 */
const FileUpload = ({ onTextExtracted, onClear }) => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, success, error
  const [errorMsg, setErrorMsg] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const targetFile = e.dataTransfer.files[0];
    if (targetFile) {
      processSelectedFile(targetFile);
    }
  };

  const handleFileSelection = (e) => {
    const targetFile = e.target.files[0];
    if (targetFile) {
      processSelectedFile(targetFile);
    }
  };

  const processSelectedFile = async (selectedFile) => {
    const extension = selectedFile.name.split('.').pop().toLowerCase();
    
    // Type validation
    if (!['txt', 'pdf', 'docx'].includes(extension)) {
      setStatus('error');
      setFile(selectedFile);
      setErrorMsg('Invalid format. Only .txt, .pdf, or .docx extensions are supported.');
      return;
    }

    setFile(selectedFile);
    setStatus('uploading');
    setErrorMsg('');

    try {
      // Direct call to Axios file parser endpoint
      const result = await uploadFilePayload(selectedFile);
      if (result && typeof result.text === 'string') {
        setStatus('success');
        onTextExtracted(result.text, selectedFile.name);
      } else {
        throw new Error('Text extractor returned blank data.');
      }
    } catch (err) {
      setStatus('error');
      const message = err.response?.data?.detail || 'Extraction failed. The file may be corrupt or encrypted.';
      setErrorMsg(message);
    }
  };

  const resetUploader = () => {
    setFile(null);
    setStatus('idle');
    setErrorMsg('');
    onClear();
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="w-full flex flex-col text-left">
      <label className="block text-xs font-bold text-slate-400/90 tracking-wider uppercase mb-2">
        Source Materials / Context File
      </label>
      {status === 'idle' && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`glass-card border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all duration-300 ${
            dragOver
              ? 'border-teal-500 bg-teal-950/10 shadow-[0_0_20px_rgba(20,184,166,0.2)] scale-[1.01]'
              : 'border-slate-800/50 hover:border-teal-500/40'
          }`}
        >
          <input
            type="file"
            ref={inputRef}
            onChange={handleFileSelection}
            accept=".txt,.pdf,.docx"
            className="hidden"
          />
          <FiUploadCloud className={`w-8 h-8 mb-2.5 transition-colors duration-300 ${
            dragOver ? 'text-teal-400' : 'text-slate-500'
          }`} />
          <p className="text-xs font-semibold text-white">Drag & drop context files here</p>
          <p className="text-[10px] text-slate-500 font-medium mt-1">Accepts PDF, DOCX, TXT up to 5MB</p>
        </div>
      )}

      {status === 'uploading' && (
        <div className="glass-card border border-slate-800 p-4 rounded-xl flex items-center justify-between animate-pulse">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-teal-400">
              <FiFile className="w-5 h-5" />
            </div>
            <div className="text-left min-w-0">
              <p className="text-xs font-bold text-white truncate max-w-[150px] sm:max-w-[200px]">{file?.name}</p>
              <p className="text-[10px] text-slate-400 font-semibold flex items-center space-x-1.5 mt-0.5">
                <FiLoader className="w-2.5 h-2.5 animate-spin text-teal-400" />
                <span>Reading & parsing text content...</span>
              </p>
            </div>
          </div>
        </div>
      )}      {status === 'success' && (
        <div className="glass-card border border-emerald-500/20 bg-emerald-950/5 p-4 rounded-xl flex items-center justify-between">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="p-2 bg-emerald-950/30 border border-emerald-500/20 rounded-lg text-emerald-400 flex-shrink-0">
              <FiCheck className="w-5 h-5" />
            </div>
            <div className="text-left min-w-0">
              <p className="text-xs font-bold text-emerald-300 truncate max-w-[150px] sm:max-w-[200px]">{file?.name}</p>
              <p className="text-[9px] text-emerald-500/80 font-bold uppercase tracking-wider">Context Loaded Successfully</p>
            </div>
          </div>
          <button
            onClick={resetUploader}
            aria-label="Remove File"
            className="p-1.5 rounded-lg hover:bg-slate-800/30 text-slate-500 hover:text-white transition-colors"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>
      )}

      {status === 'error' && (
        <div className="glass-card border border-rose-500/25 bg-rose-950/5 p-4 rounded-xl flex items-center justify-between">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="p-2 bg-rose-950/30 border border-rose-500/20 rounded-lg text-rose-400 flex-shrink-0">
              <FiAlertCircle className="w-5 h-5" />
            </div>
            <div className="text-left min-w-0">
              <p className="text-xs font-bold text-rose-300 truncate max-w-[150px] sm:max-w-[200px]">{file?.name || 'File error'}</p>
              <p className="text-[10px] text-rose-400 font-semibold leading-tight mt-0.5">{errorMsg}</p>
            </div>
          </div>
          <button
            onClick={resetUploader}
            aria-label="Clear Error"
            className="p-1.5 rounded-lg hover:bg-slate-800/30 text-slate-400 hover:text-white transition-colors"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
