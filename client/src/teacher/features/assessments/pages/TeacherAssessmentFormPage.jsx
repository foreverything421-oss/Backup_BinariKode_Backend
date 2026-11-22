import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FileCheck, ArrowLeft, Shield, Clock, Calendar,
  BookOpen, Plus, Check, AlertTriangle, Save,
  RefreshCw, Search, RotateCcw, User
} from 'lucide-react';
import { useAuth } from '@/auth/hooks/useAuth';
import teacherService from '@/teacher/services/teacherService';
import toast from 'react-hot-toast';

const TeacherAssessmentFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEditing = Boolean(id);

  const DRAFT_KEY = `assessment_form_draft_${user?._id || 'user'}`;

  const [loading, setLoading] = useState(false);
  const [fetchingQuestions, setFetchingQuestions] = useState(true);
  const [refreshingQuestions, setRefreshingQuestions] = useState(false);
  const [availableQuestions, setAvailableQuestions] = useState([]);
  const [hasRestoredDraft, setHasRestoredDraft] = useState(false);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [authorFilter, setAuthorFilter] = useState('all'); // 'all' | 'mine'

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [selectedQuestions, setSelectedQuestions] = useState([]); // [{ questionId, points }]
  const [proctoringConfig, setProctoringConfig] = useState({
    maxWarnings: 2,
    forceFullscreen: true,
    disableCopyPaste: true,
    autoSubmitOnViolations: true,
  });

  // Track if initial load is done so draft auto-saver doesn't trigger prematurely
  const initialLoadDone = useRef(false);

  // Fetch question list (supporting scope: 'all' for all teachers in college)
  const fetchQuestionsList = async (showFeedback = false) => {
    if (showFeedback) setRefreshingQuestions(true);
    try {
      const qRes = await teacherService.getMyQuestions({
        scope: 'all',
        forAssessment: 'true',
        limit: 200,
      });
      const qList = qRes.data?.data?.questions || [];
      setAvailableQuestions(qList);
      if (showFeedback) {
        toast.success(`Question pool refreshed (${qList.length} available).`);
      }
    } catch (err) {
      if (showFeedback) {
        toast.error('Failed to refresh questions.');
      }
    } finally {
      if (showFeedback) setRefreshingQuestions(false);
      setFetchingQuestions(false);
    }
  };

  // Window Focus Auto-Sync: Automatically re-fetches question pool when user returns from another tab
  useEffect(() => {
    const handleFocus = () => {
      fetchQuestionsList(false);
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  // Initial load: Fetch questions + assessment details (if edit) or draft (if new)
  useEffect(() => {
    const init = async () => {
      setFetchingQuestions(true);
      try {
        await fetchQuestionsList(false);

        if (isEditing) {
          const testRes = await teacherService.getAssessment(id);
          const t = testRes.data.data.assessment;
          setTitle(t.title || '');
          setDescription(t.description || '');
          setStartTime(t.startTime ? new Date(t.startTime).toISOString().slice(0, 16) : '');
          setEndTime(t.endTime ? new Date(t.endTime).toISOString().slice(0, 16) : '');
          setDurationMinutes(t.durationMinutes || 60);
          setSelectedQuestions(
            t.questions?.map((q) => ({
              questionId: q.questionId?._id || q.questionId,
              points: q.points || 100,
            })) || []
          );
          if (t.proctoringConfig) {
            setProctoringConfig({
              maxWarnings: t.proctoringConfig.maxWarnings ?? 2,
              forceFullscreen: t.proctoringConfig.forceFullscreen ?? true,
              disableCopyPaste: t.proctoringConfig.disableCopyPaste ?? true,
              autoSubmitOnViolations: t.proctoringConfig.autoSubmitOnViolations ?? true,
            });
          }
        } else {
          // Check if user has an unsubmitted draft saved in sessionStorage
          const savedDraft = sessionStorage.getItem(DRAFT_KEY);
          if (savedDraft) {
            try {
              const draft = JSON.parse(savedDraft);
              if (draft.title || draft.selectedQuestions?.length > 0) {
                setTitle(draft.title || '');
                setDescription(draft.description || '');
                setStartTime(draft.startTime || '');
                setEndTime(draft.endTime || '');
                setDurationMinutes(draft.durationMinutes || 60);
                setSelectedQuestions(draft.selectedQuestions || []);
                if (draft.proctoringConfig) setProctoringConfig(draft.proctoringConfig);
                setHasRestoredDraft(true);
              }
            } catch (_) {}
          }

          // If no start/end time set yet, set defaults
          if (!startTime) {
            const now = new Date();
            now.setMinutes(now.getMinutes() + 30);
            setStartTime(now.toISOString().slice(0, 16));

            const later = new Date(now.getTime() + 2 * 60 * 60 * 1000);
            setEndTime(later.toISOString().slice(0, 16));
          }
        }
      } catch (err) {
        toast.error('Failed to load assessment details.');
      } finally {
        setFetchingQuestions(false);
        initialLoadDone.current = true;
      }
    };

    init();
  }, [id, isEditing]);

  // Auto-save form draft to sessionStorage for new assessments so refresh never loses data
  useEffect(() => {
    if (isEditing || !initialLoadDone.current) return;

    const draftData = {
      title,
      description,
      startTime,
      endTime,
      durationMinutes,
      selectedQuestions,
      proctoringConfig,
      savedAt: Date.now(),
    };

    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draftData));
  }, [
    title,
    description,
    startTime,
    endTime,
    durationMinutes,
    selectedQuestions,
    proctoringConfig,
    isEditing,
  ]);

  const clearDraft = () => {
    sessionStorage.removeItem(DRAFT_KEY);
    setHasRestoredDraft(false);
    setTitle('');
    setDescription('');
    setSelectedQuestions([]);
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    setStartTime(now.toISOString().slice(0, 16));
    const later = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    setEndTime(later.toISOString().slice(0, 16));
    setDurationMinutes(60);
    toast.success('Draft cleared.');
  };

  const getFixedDifficultyPoints = (difficulty) => {
    switch (difficulty) {
      case 'Hard':
        return 100;
      case 'Medium':
        return 75;
      default:
        return 50;
    }
  };

  const toggleQuestionSelection = (qId) => {
    setSelectedQuestions((prev) => {
      const exists = prev.find((item) => item.questionId === qId);
      if (exists) {
        return prev.filter((item) => item.questionId !== qId);
      } else {
        const targetQ = availableQuestions.find((q) => q._id === qId);
        const fixedPoints = getFixedDifficultyPoints(targetQ?.difficulty);
        return [...prev, { questionId: qId, points: fixedPoints }];
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a test title.');
      return;
    }
    if (!startTime || !endTime) {
      toast.error('Please set both start and end times.');
      return;
    }
    if (new Date(startTime) >= new Date(endTime)) {
      toast.error('End time must be after start time.');
      return;
    }
    if (selectedQuestions.length === 0) {
      toast.error('Please select at least 1 coding challenge for this assessment.');
      return;
    }

    setLoading(true);
    const payload = {
      title,
      description,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      durationMinutes: parseInt(durationMinutes, 10),
      questions: selectedQuestions,
      proctoringConfig,
    };

    try {
      if (isEditing) {
        await teacherService.updateAssessment(id, payload);
        toast.success('Assessment updated successfully.');
      } else {
        await teacherService.createAssessment(payload);
        sessionStorage.removeItem(DRAFT_KEY);
        toast.success('Assessment scheduled successfully.');
      }
      navigate('/teacher/tests');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save assessment.');
    } finally {
      setLoading(false);
    }
  };

  // Filter available questions based on search & author tabs
  const filteredQuestions = availableQuestions.filter((q) => {
    // Author tab filter
    if (authorFilter === 'mine') {
      const authorId = q.createdBy?._id || q.createdBy;
      if (authorId?.toString() !== user?._id?.toString()) return false;
    }

    // Search query filter
    if (searchQuery.trim()) {
      const term = searchQuery.toLowerCase();
      const titleMatch = q.title?.toLowerCase().includes(term);
      const tagMatch = (q.tags || []).some((t) => t.toLowerCase().includes(term));
      const authorMatch = q.createdBy?.fullName?.toLowerCase().includes(term);
      return titleMatch || tagMatch || authorMatch;
    }
    return true;
  });

  const myQuestionsCount = availableQuestions.filter(
    (q) => (q.createdBy?._id || q.createdBy)?.toString() === user?._id?.toString()
  ).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in font-ibm-sans pb-12">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/teacher/tests"
          className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-[#1c1917] transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <FileCheck className="text-amber-700 dark:text-amber-400" size={22} />
            {isEditing ? 'Edit Assessment' : 'Create Scheduled Assessment'}
          </h2>
          <p className="text-stone-500 dark:text-stone-400 text-xs">
            Configure schedule windows, select question pool from college faculty, and customize proctoring violation rules.
          </p>
        </div>
      </div>

      {/* Draft Restored Banner */}
      {hasRestoredDraft && !isEditing && (
        <div className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/10 flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <RotateCcw size={14} />
            <span>Restored unsubmitted draft. Your form inputs and question choices are preserved.</span>
          </div>
          <button
            type="button"
            onClick={clearDraft}
            className="underline hover:text-amber-950 dark:hover:text-amber-100 font-semibold cursor-pointer"
          >
            Clear Draft
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Details */}
        <div className="card space-y-4">
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 border-b border-[#e0dbce] dark:border-[#292524] pb-2">
            General Information
          </h3>

          <div className="form-group">
            <label className="label">Assessment Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Midterm Coding Assessment - Data Structures"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input font-medium"
            />
          </div>

          <div className="form-group">
            <label className="label">Instructions & Notes for Students</label>
            <textarea
              rows={3}
              placeholder="Enter instructions, syllabus topics, and rules for this assessment..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input resize-none"
            />
          </div>
        </div>

        {/* Schedule & Timing */}
        <div className="card space-y-4">
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 border-b border-[#e0dbce] dark:border-[#292524] pb-2 flex items-center gap-2">
            <Clock size={16} className="text-amber-700 dark:text-amber-400" />
            Schedule & Time Window
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="form-group">
              <label className="label">Start Date & Time *</label>
              <input
                type="datetime-local"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="input font-ibm-mono text-xs"
              />
              <span className="text-[11px] text-stone-400 dark:text-stone-500 mt-0.5">
                When students can begin taking the test
              </span>
            </div>

            <div className="form-group">
              <label className="label">End Date & Time *</label>
              <input
                type="datetime-local"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="input font-ibm-mono text-xs"
              />
              <span className="text-[11px] text-stone-400 dark:text-stone-500 mt-0.5">
                Test window closing boundary
              </span>
            </div>

            <div className="form-group">
              <label className="label">Duration (Minutes) *</label>
              <input
                type="number"
                min={5}
                max={360}
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="input font-ibm-mono text-xs"
              />
              <span className="text-[11px] text-stone-400 dark:text-stone-500 mt-0.5">
                Allotted timer once student begins (e.g. 60 mins)
              </span>
            </div>
          </div>
        </div>

        {/* Proctoring & Security Settings */}
        <div className="card space-y-4">
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 border-b border-[#e0dbce] dark:border-[#292524] pb-2 flex items-center gap-2">
            <Shield size={16} className="text-emerald-700 dark:text-emerald-400" />
            Proctoring & Anti-Cheating Policy
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Warning limit */}
            <div className="p-3.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/50 dark:bg-[#1c1917]/50 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  Allowed Violation Warnings
                </span>
                <span className="text-xs font-ibm-mono font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/50 text-amber-900 dark:text-amber-400 border border-amber-300 dark:border-amber-800">
                  {proctoringConfig.maxWarnings} Warnings Max
                </span>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
                Tab switches or leaving fullscreen generate warnings. On strike {proctoringConfig.maxWarnings + 1}, the exam is automatically submitted and locked.
              </p>
            </div>

            {/* Mandatory Fullscreen Toggle */}
            <label className="p-3.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/50 dark:bg-[#1c1917]/50 flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={proctoringConfig.forceFullscreen}
                onChange={(e) =>
                  setProctoringConfig((p) => ({ ...p, forceFullscreen: e.target.checked }))
                }
                className="mt-1 h-4 w-4 accent-amber-600 rounded cursor-pointer"
              />
              <div>
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block">
                  Enforce Fullscreen Mode
                </span>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 leading-relaxed">
                  Students must accept fullscreen to start. Pressing Esc triggers a proctoring violation.
                </p>
              </div>
            </label>

            {/* Block Copy/Paste */}
            <label className="p-3.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/50 dark:bg-[#1c1917]/50 flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={proctoringConfig.disableCopyPaste}
                onChange={(e) =>
                  setProctoringConfig((p) => ({ ...p, disableCopyPaste: e.target.checked }))
                }
                className="mt-1 h-4 w-4 accent-amber-600 rounded cursor-pointer"
              />
              <div>
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block">
                  Restrict External Copy & Paste
                </span>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 leading-relaxed">
                  Prevents pasting snippets directly into the exam editor from ChatGPT or outside sources.
                </p>
              </div>
            </label>

            {/* Auto Submit */}
            <label className="p-3.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/50 dark:bg-[#1c1917]/50 flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={proctoringConfig.autoSubmitOnViolations}
                onChange={(e) =>
                  setProctoringConfig((p) => ({ ...p, autoSubmitOnViolations: e.target.checked }))
                }
                className="mt-1 h-4 w-4 accent-amber-600 rounded cursor-pointer"
              />
              <div>
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block">
                  Hard Auto-Submit on Final Strike
                </span>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 leading-relaxed">
                  Automatically freezes code, logs timestamps, and forces evaluation upon violation limit.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Question Pool Selector */}
        <div className="card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#e0dbce] dark:border-[#292524] pb-2">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <BookOpen size={16} className="text-amber-700 dark:text-amber-400" />
                Select Questions ({selectedQuestions.length} selected)
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                Choose challenges authored across your department &amp; college faculty.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchQuestionsList(true)}
                disabled={refreshingQuestions}
                className="btn-secondary btn-xs flex items-center gap-1.5 cursor-pointer text-xs"
                title="Refresh question bank"
              >
                <RefreshCw size={12} className={refreshingQuestions ? 'animate-spin' : ''} />
                <span>Refresh List</span>
              </button>
              <Link
                to="/teacher/questions/new"
                target="_blank"
                className="btn-primary btn-xs flex items-center gap-1 text-xs"
                title="Create a new question in a new tab"
              >
                <Plus size={13} />
                <span>Create New Question</span>
              </Link>
            </div>
          </div>

          {/* Search & Author Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Search questions by title, tag, or author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pl-8 py-1.5 text-xs font-ibm-sans"
              />
            </div>
            <div className="flex items-center gap-1 bg-[#f6f4ee] dark:bg-[#1c1917] p-0.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setAuthorFilter('all')}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                  authorFilter === 'all'
                    ? 'bg-amber-600 text-white font-bold shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                }`}
              >
                All College ({availableQuestions.length})
              </button>
              <button
                type="button"
                onClick={() => setAuthorFilter('mine')}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                  authorFilter === 'mine'
                    ? 'bg-amber-600 text-white font-bold shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                }`}
              >
                My Authored ({myQuestionsCount})
              </button>
            </div>
          </div>

          {fetchingQuestions ? (
            <div className="py-8 text-center text-xs text-stone-500">
              <RefreshCw size={16} className="animate-spin mx-auto mb-2 text-amber-600" />
              Loading question bank...
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="p-6 text-center text-xs text-stone-500 font-ibm-mono">
              {searchQuery || authorFilter === 'mine'
                ? 'No questions matched your filter. Click "Refresh List" or adjust search.'
                : "No questions found in your college bank. Click '+ Create New Question' above."}
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {filteredQuestions.map((q) => {
                const isSelected = selectedQuestions.some((item) => item.questionId === q._id);
                const currentItem = selectedQuestions.find((item) => item.questionId === q._id);
                const isMyQuestion =
                  (q.createdBy?._id || q.createdBy)?.toString() === user?._id?.toString();

                return (
                  <div
                    key={q._id}
                    onClick={() => toggleQuestionSelection(q._id)}
                    className={`p-3 rounded-lg border transition-all flex items-center justify-between gap-3 cursor-pointer select-none ${
                      isSelected
                        ? 'border-amber-600 dark:border-amber-500 bg-amber-50/40 dark:bg-amber-950/20'
                        : 'border-[#e0dbce] dark:border-[#292524] hover:bg-stone-50 dark:hover:bg-[#1c1917]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 ${
                          isSelected
                            ? 'bg-amber-700 border-amber-700 text-white'
                            : 'border-stone-300 dark:border-stone-700 bg-white dark:bg-[#141210]'
                        }`}
                      >
                        {isSelected && <Check size={13} />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                            {q.title}
                          </p>
                          {isMyQuestion ? (
                            <span className="badge bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-[9px] px-1.5 py-0.2 rounded font-ibm-mono font-medium">
                              By You
                            </span>
                          ) : (
                            <span className="text-[10px] text-stone-500 dark:text-stone-400 font-ibm-sans flex items-center gap-1">
                              <User size={10} className="text-stone-400" />
                              {q.createdBy?.fullName || 'Faculty'}
                              {q.departmentId?.code ? ` (${q.departmentId.code})` : ''}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-ibm-mono capitalize text-stone-500">
                          {q.difficulty} • {q.tags?.slice(0, 3).join(', ') || 'General'}
                        </span>
                      </div>
                    </div>

                    {isSelected ? (
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800 text-xs font-ibm-mono font-bold">
                          {currentItem?.points || getFixedDifficultyPoints(q.difficulty)} pts
                        </span>
                      </div>
                    ) : (
                      <span className="text-[11px] font-ibm-mono text-stone-400">
                        {getFixedDifficultyPoints(q.difficulty)} pts
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#e0dbce] dark:border-[#292524]">
          <Link
            to="/teacher/tests"
            onClick={() => {
              if (!isEditing) sessionStorage.removeItem(DRAFT_KEY);
            }}
            className="btn-secondary btn-sm"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary btn-sm flex items-center gap-2 cursor-pointer"
          >
            <Save size={15} />
            {loading ? 'Saving Assessment...' : isEditing ? 'Update Assessment' : 'Publish & Schedule'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TeacherAssessmentFormPage;
