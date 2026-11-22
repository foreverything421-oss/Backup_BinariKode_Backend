import { useState, useRef } from 'react';
import {
  Upload, FileText, Download, CheckCircle2, AlertCircle,
  X, Loader2, Users, FileCheck, Info
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function BulkImportModal({
  isOpen,
  onClose,
  title = 'Bulk Import',
  type = 'students', // 'students' | 'teachers'
  onUpload, // async (formData) => res
  onSuccess,
}) {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleDownloadTemplate = () => {
    let csvContent = '';
    let filename = '';

    if (type === 'teachers') {
      csvContent = 'email,fullName\nprof.sharma@college.edu,Prof. Sharma\ndr.verma@college.edu,Dr. Verma\n';
      filename = 'teacher_import_template.csv';
    } else {
      csvContent = 'email\nstudent1@college.edu\nstudent2@college.edu\nstudent3@college.edu\n';
      filename = 'student_import_template.csv';
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${filename}`);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (!selected.name.toLowerCase().endsWith('.csv')) {
        toast.error('Only CSV (.csv) files are allowed.');
        return;
      }
      setFile(selected);
      setUploadResult(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      if (!dropped.name.toLowerCase().endsWith('.csv')) {
        toast.error('Only CSV (.csv) files are allowed.');
        return;
      }
      setFile(dropped);
      setUploadResult(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a CSV file to upload.');
      return;
    }

    setIsUploading(true);
    setUploadResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await onUpload(formData);
      const data = res.data?.data || res.data || {};
      setUploadResult(data);
      toast.success(res.data?.message || 'Bulk import completed!');
      if (onSuccess) onSuccess(data);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Import failed. Check file format.';
      toast.error(msg);
      setUploadResult({
        hasError: true,
        errorMessage: msg,
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setUploadResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in font-ibm-sans">
      <div className="card w-full max-w-lg border border-stone-200 dark:border-stone-800 shadow-2xl p-6 relative animate-slide-up max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition"
        >
          <X size={18} />
        </button>

        {/* Modal Title */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/20 shrink-0">
            <Upload size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {title}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Batch invitation dispatch via structured CSV file
            </p>
          </div>
        </div>

        {/* Download Template Banner */}
        <div className="mb-4 p-3 bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 rounded-lg flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Info size={16} className="text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="text-stone-600 dark:text-stone-300">
              Need the expected column format?
            </span>
          </div>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="btn-secondary text-xs py-1 px-2.5 flex items-center gap-1.5 shrink-0 hover:text-amber-600"
          >
            <Download size={13} />
            <span>Download CSV Template</span>
          </button>
        </div>

        {/* Upload Form or Results View */}
        {!uploadResult ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                dragOver
                  ? 'border-amber-500 bg-amber-500/5'
                  : file
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : 'border-stone-300 dark:border-stone-700 hover:border-amber-500/60 bg-stone-50/50 dark:bg-stone-900/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />

              {file ? (
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
                    <FileCheck size={24} />
                  </div>
                  <p className="font-semibold text-stone-900 dark:text-stone-100 text-sm">
                    {file.name}
                  </p>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    {(file.size / 1024).toFixed(1)} KB — Click or drag another file to replace
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2">
                    <Upload size={22} />
                  </div>
                  <p className="font-semibold text-stone-800 dark:text-stone-200 text-sm">
                    Click to browse or drag &amp; drop your CSV
                  </p>
                  <p className="text-[11px] text-stone-400 mt-1">
                    Maximum file size 5MB. Standard UTF-8 CSV formatting.
                  </p>
                </div>
              )}
            </div>

            {/* Column reference pill */}
            <div className="text-[11px] text-stone-500 dark:text-stone-400 flex items-center gap-1.5 px-1">
              <span className="font-semibold text-stone-700 dark:text-stone-300">Expected columns:</span>
              <code className="bg-stone-100 dark:bg-stone-800 px-1.5 py-0.5 rounded text-amber-600 dark:text-amber-400 font-ibm-mono">
                {type === 'teachers' ? 'email, fullName' : 'email, fullName, rollNumber, passingYear, section'}
              </code>
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isUploading}
                className="btn-secondary text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUploading || !file}
                className="btn-primary text-xs flex items-center gap-2"
              >
                {isUploading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Processing &amp; Dispatching Invites...</span>
                  </>
                ) : (
                  <>
                    <Upload size={14} />
                    <span>Upload &amp; Dispatch Invitations</span>
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* Results Summary View */
          <div className="space-y-4 animate-fade-in">
            {uploadResult.hasError ? (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-start gap-2.5">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">Import Failed</p>
                  <p className="mt-1 leading-relaxed">{uploadResult.errorMessage}</p>
                </div>
              </div>
            ) : (
              <>
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs">
                  <div className="flex items-center gap-2 font-bold text-sm text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 size={18} />
                    <span>Import Completed Successfully</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mt-3 text-center">
                    <div className="bg-white/60 dark:bg-stone-900/60 p-2 rounded-lg border border-emerald-500/20">
                      <p className="text-[10px] uppercase tracking-wider font-ibm-mono text-stone-500">Processed</p>
                      <p className="text-lg font-bold text-stone-900 dark:text-stone-100">{uploadResult.totalRows || 0}</p>
                    </div>
                    <div className="bg-white/60 dark:bg-stone-900/60 p-2 rounded-lg border border-emerald-500/20">
                      <p className="text-[10px] uppercase tracking-wider font-ibm-mono text-emerald-600">Invited</p>
                      <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{uploadResult.inserted || 0}</p>
                    </div>
                    <div className="bg-white/60 dark:bg-stone-900/60 p-2 rounded-lg border border-emerald-500/20">
                      <p className="text-[10px] uppercase tracking-wider font-ibm-mono text-amber-600">Duplicates</p>
                      <p className="text-lg font-bold text-amber-600 dark:text-amber-400">{uploadResult.duplicates || 0}</p>
                    </div>
                  </div>
                </div>

                {/* Duplicate notices if any */}
                {uploadResult.duplicateEmails?.length > 0 && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs">
                    <p className="font-semibold text-amber-700 dark:text-amber-400 mb-1">
                      Skipped Existing / Duplicate Emails ({uploadResult.duplicateEmails.length}):
                    </p>
                    <p className="font-ibm-mono text-[11px] text-stone-600 dark:text-stone-400 break-all max-h-24 overflow-y-auto">
                      {uploadResult.duplicateEmails.join(', ')}
                    </p>
                  </div>
                )}

                {/* Row errors if any */}
                {uploadResult.errors?.length > 0 && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs">
                    <p className="font-semibold text-red-600 dark:text-red-400 mb-1">
                      Row Errors ({uploadResult.errors.length}):
                    </p>
                    <div className="max-h-28 overflow-y-auto space-y-1 font-ibm-mono text-[11px] text-stone-600 dark:text-stone-400">
                      {uploadResult.errors.map((err, i) => (
                        <p key={i}>
                          Row {err.row}: {err.reason} {err.email ? `(${err.email})` : ''}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="btn-secondary text-xs"
              >
                Upload Another File
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-primary text-xs"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
