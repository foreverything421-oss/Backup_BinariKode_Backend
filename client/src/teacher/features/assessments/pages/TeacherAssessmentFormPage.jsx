import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FileCheck, ArrowLeft, Shield, Clock,
  BookOpen, Plus, Check, Save,
  RefreshCw, Search, RotateCcw, User, Globe, Building2, Users, X, Tag
} from 'lucide-react';
import { useAuth } from '@/auth/hooks/useAuth';
import teacherService from '@/teacher/services/teacherService';
import { TableRowsSkeleton } from '@/shared/components/DashboardSkeletons';
import toast from 'react-hot-toast';

import SuperAdminAssessmentTarget from '../components/SuperAdminAssessmentTarget';
import AssessmentSectionBuilder, { newSection } from '../components/AssessmentSectionBuilder';

const PICKER_PAGE_SIZE = 30;
const toLocalDateTime = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

const AssessmentForm = ({ targetCollege }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEditing = Boolean(id);

  const DRAFT_KEY = `assessment_form_draft_${user?._id || 'user'}${targetCollege ? `_${targetCollege._id}` : ''}`;

  const [resultsVisibility, setResultsVisibility] = useState('after_end');
  const [assessmentStatus, setAssessmentStatus] = useState('published');
  const [loading, setLoading] = useState(false);
  const [fetchingQuestions, setFetchingQuestions] = useState(true);
  const [loadingMoreQuestions, setLoadingMoreQuestions] = useState(false);
  const [refreshingQuestions, setRefreshingQuestions] = useState(false);
  const [availableQuestions, setAvailableQuestions] = useState([]);
  const [questionPagination, setQuestionPagination] = useState({ page: 1, limit: PICKER_PAGE_SIZE, total: 0, totalPages: 1 });
  const [hasRestoredDraft, setHasRestoredDraft] = useState(false);

  // Search, Difficulty, Topic & Source Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'practice' | 'faculty' | 'me'
  const [difficultyFilter, setDifficultyFilter] = useState(''); // '' | 'Easy' | 'Medium' | 'Hard'
  const [tagFilter, setTagFilter] = useState('');
  const [availableTags, setAvailableTags] = useState([]);
  const [selectedQuestionDetails, setSelectedQuestionDetails] = useState({});

  // Audience Options & Selection
  const [audienceOptions, setAudienceOptions] = useState({
    departments: [],
    passingYears: [],
    sections: [],
    yearsByDepartment: {},
    sectionsByDeptYear: {},
  });
  const [audienceMode, setAudienceMode] = useState('institute'); // 'institute' | 'department' | 'batch'
  const [selectedDeptId, setSelectedDeptId] = useState(user?.departmentId || '');
  const [selectedYears, setSelectedYears] = useState([]);
  const [selectedSections, setSelectedSections] = useState([]);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [legacyQuestions, setLegacyQuestions] = useState([]);
  const [examSections, setExamSections] = useState(null);
  const [activeSectionId, setActiveSectionId] = useState(null);
  const activeSection = examSections?.find((section) => section.id === activeSectionId);
  const selectedQuestions = examSections ? (activeSection?.type === 'programming' ? activeSection.questions : []) : legacyQuestions;
  const setSelectedQuestions = (value) => {
    if (!examSections) return setLegacyQuestions(value);
    setExamSections((previous) => previous.map((section) => section.id === activeSectionId && section.type === 'programming'
      ? { ...section, questions: typeof value === 'function' ? value(section.questions) : value } : section));
  }; // [{ questionId, points }]
  const [proctoringConfig, setProctoringConfig] = useState({
    maxWarnings: 2,
    forceFullscreen: true,
    disableCopyPaste: true,
    autoSubmitOnViolations: true,
  });
  // Show students the first failing (even hidden) test case after a failed submit
  const [revealFailedTestCase, setRevealFailedTestCase] = useState(false);

  // Track if initial load is done so draft auto-saver doesn't trigger prematurely
  const initialLoadDone = useRef(false);
  const pickerScrollRef = useRef(null);
  const pickerSentinelRef = useRef(null);
  const isFetchingQuestionsRef = useRef(false);

  // Fetch paginated questions for picker
  const fetchQuestionsList = useCallback(
    async ({ page = 1, append = false, showFeedback = false } = {}) => {
      if (append && isFetchingQuestionsRef.current) return;
      isFetchingQuestionsRef.current = true;

      if (showFeedback) setRefreshingQuestions(true);
      if (append) setLoadingMoreQuestions(true);
      else setFetchingQuestions(true);

      try {
        const qRes = await teacherService.getMyQuestions({
          scope: 'all',
          forAssessment: 'true',
          page,
          limit: PICKER_PAGE_SIZE,
          search: searchQuery.trim() || undefined,
          source: sourceFilter !== 'all' ? sourceFilter : undefined,
          difficulty: difficultyFilter || undefined,
          tag: tagFilter || undefined,
        });
        const incoming = qRes.data?.data?.questions || [];
        const nextPag = qRes.data?.data?.pagination || {
          page,
          limit: PICKER_PAGE_SIZE,
          total: incoming.length,
          totalPages: 1,
        };

        setAvailableQuestions((prev) => {
          if (!append) return incoming;
          const seen = new Set(prev.map((q) => q._id));
          return [...prev, ...incoming.filter((q) => !seen.has(q._id))];
        });
        // Hydrate metadata map for any already-selected questions (e.g. from draft)
        setSelectedQuestionDetails((prev) => {
          let changed = false;
          const next = { ...prev };
          incoming.forEach((q) => {
            if (!next[q._id]) {
              next[q._id] = q;
              changed = true;
            }
          });
          return changed ? next : prev;
        });
        setQuestionPagination(nextPag);

        if (showFeedback) {
          toast.success(`Question pool refreshed (${nextPag.total} available).`);
        }
      } catch {
        if (showFeedback) {
          toast.error('Failed to refresh questions.');
        }
      } finally {
        isFetchingQuestionsRef.current = false;
        if (showFeedback) setRefreshingQuestions(false);
        setFetchingQuestions(false);
        setLoadingMoreQuestions(false);
      }
    },
    [searchQuery, sourceFilter, difficultyFilter, tagFilter]
  );

  // Re-fetch page 1 when searchQuery or sourceFilter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuestionsList({ page: 1, append: false });
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchQuestionsList]);

  const hasMoreQuestions = questionPagination.page < questionPagination.totalPages;

  // Infinite scroll inside the Select Questions container
  useEffect(() => {
    const sentinel = pickerSentinelRef.current;
    const root = pickerScrollRef.current;
    if (!sentinel || !root || !hasMoreQuestions || fetchingQuestions || loadingMoreQuestions) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetchingQuestionsRef.current) {
          fetchQuestionsList({ page: questionPagination.page + 1, append: true });
        }
      },
      { root, rootMargin: '150px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMoreQuestions, fetchingQuestions, loadingMoreQuestions, questionPagination.page, fetchQuestionsList, activeSectionId]);

  // Initial load: Fetch audience options + assessment details (if edit) or draft (if new)
  useEffect(() => {
    const init = async () => {
      try {
        const [optRes, tagRes] = await Promise.all([
          teacherService.getAudienceOptions().catch(() => null),
          teacherService.getQuestionTags().catch(() => null),
        ]);
        const opts = optRes?.data?.data;
        if (opts) {
          setAudienceOptions(opts);
          if (!selectedDeptId && opts.departments?.length > 0) {
            setSelectedDeptId(user?.departmentId || opts.departments[0]._id);
          }
        }
        const tagList = tagRes?.data?.data?.tags;
        if (Array.isArray(tagList)) {
          setAvailableTags(tagList);
        }

        if (isEditing) {
          const testRes = await teacherService.getAssessment(id);
          const t = testRes.data.data.assessment;
          if (t.sections?.length) { setExamSections(t.sections); setActiveSectionId(t.sections[0].id); }
          setAssessmentStatus(t.status || 'published');
          setResultsVisibility(t.resultsVisibility || 'after_end');
          setTitle(t.title || '');
          setDescription(t.description || '');
          setStartTime(t.startTime ? toLocalDateTime(new Date(t.startTime)) : '');
          setEndTime(t.endTime ? toLocalDateTime(new Date(t.endTime)) : '');
          setDurationMinutes(t.durationMinutes || 60);
          setLegacyQuestions(
            t.questions?.map((q) => ({
              questionId: q.questionId?._id || q.questionId,
              points: q.points || 100,
            })) || []
          );
          const detailsMap = {};
          (t.questions || []).forEach((item) => {
            if (item.questionId && typeof item.questionId === 'object' && item.questionId._id) {
              detailsMap[item.questionId._id] = item.questionId;
            }
          });
          setSelectedQuestionDetails((prev) => ({ ...prev, ...detailsMap }));
          if (t.proctoringConfig) {
            setProctoringConfig({
              maxWarnings: t.proctoringConfig.maxWarnings ?? 2,
              forceFullscreen: t.proctoringConfig.forceFullscreen ?? true,
              disableCopyPaste: t.proctoringConfig.disableCopyPaste ?? true,
              autoSubmitOnViolations: t.proctoringConfig.autoSubmitOnViolations ?? true,
            });
          }
          setRevealFailedTestCase(Boolean(t.revealFailedTestCase));
          if (t.audience) {
            if (t.audience.scope === 'departments') {
              const firstDept = t.audience.departmentIds?.[0]?._id || t.audience.departmentIds?.[0] || '';
              setSelectedDeptId(firstDept);
              if (t.audience.passingYears?.length > 0) {
                setAudienceMode('batch');
                setSelectedYears(t.audience.passingYears.map(Number));
                setSelectedSections(t.audience.sections || []);
              } else {
                setAudienceMode('department');
                setSelectedYears([]);
                setSelectedSections([]);
              }
            } else {
              setAudienceMode('institute');
            }
          }
        } else {
          // Check if user has an unsubmitted draft saved in sessionStorage
          const savedDraft = sessionStorage.getItem(DRAFT_KEY);
          let hasSavedSchedule = false;
          if (savedDraft) {
            try {
              const draft = JSON.parse(savedDraft);
              if (draft.title || draft.selectedQuestions?.length > 0 || draft.examSections?.length) {
                if (draft.examSections?.length) { setExamSections(draft.examSections); setActiveSectionId(draft.examSections[0].id); }
                hasSavedSchedule = Boolean(draft.startTime && draft.endTime);
                setTitle(draft.title || '');
                setDescription(draft.description || '');
                setStartTime(draft.startTime || '');
                setEndTime(draft.endTime || '');
                setDurationMinutes(draft.durationMinutes || 60);
                setLegacyQuestions(draft.selectedQuestions || []);
                if (draft.selectedQuestionDetails) {
                  setSelectedQuestionDetails(draft.selectedQuestionDetails);
                }
                if (draft.resultsVisibility) setResultsVisibility(draft.resultsVisibility);
                if (draft.proctoringConfig) setProctoringConfig(draft.proctoringConfig);
                if (typeof draft.revealFailedTestCase === 'boolean') setRevealFailedTestCase(draft.revealFailedTestCase);
                if (draft.audienceMode) setAudienceMode(draft.audienceMode);
                if (draft.selectedDeptId) setSelectedDeptId(draft.selectedDeptId);
                if (draft.selectedYears) setSelectedYears(draft.selectedYears);
                if (draft.selectedSections) setSelectedSections(draft.selectedSections);
                setHasRestoredDraft(true);
              }
            } catch (_) {}
          }

          // If no start/end time set yet, set defaults
          if (!hasSavedSchedule) {
            const now = new Date();
            now.setMinutes(now.getMinutes() + 30);
            setStartTime(toLocalDateTime(now));

            const later = new Date(now.getTime() + 2 * 60 * 60 * 1000);
            setEndTime(toLocalDateTime(later));
          }
        }
      } catch {
        toast.error('Failed to load assessment details.');
      } finally {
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
      resultsVisibility,
      selectedQuestions: legacyQuestions,
      examSections,
      selectedQuestionDetails,
      proctoringConfig,
      revealFailedTestCase,
      audienceMode,
      selectedDeptId,
      selectedYears,
      selectedSections,
      savedAt: Date.now(),
    };

    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draftData));
  }, [
    title,
    description,
    startTime,
    endTime,
    durationMinutes,
    legacyQuestions,
    resultsVisibility,
    examSections,
    selectedQuestionDetails,
    proctoringConfig,
    revealFailedTestCase,
    audienceMode,
    selectedDeptId,
    selectedYears,
    selectedSections,
    isEditing,
  ]);

  const clearDraft = () => {
    sessionStorage.removeItem(DRAFT_KEY);
    setHasRestoredDraft(false);
    setExamSections(null);
    setActiveSectionId(null);
    setLegacyQuestions([]);
    setTitle('');
    setDescription('');
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    setStartTime(toLocalDateTime(now));
    const later = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    setEndTime(toLocalDateTime(later));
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

  const toggleQuestionSelection = (qOrId) => {
    const qId = typeof qOrId === 'object' && qOrId !== null ? qOrId._id : qOrId;
    const targetQ =
      typeof qOrId === 'object' && qOrId !== null
        ? qOrId
        : availableQuestions.find((q) => q._id === qId) || selectedQuestionDetails[qId];

    if (targetQ) {
      setSelectedQuestionDetails((prev) => ({
        ...prev,
        [qId]: {
          _id: targetQ._id,
          title: targetQ.title,
          difficulty: targetQ.difficulty,
          tags: targetQ.tags || [],
          postedBy: targetQ.postedBy,
          isFaculty: targetQ.isFaculty,
          createdBy: targetQ.createdBy,
          departmentId: targetQ.departmentId,
        },
      }));
    }

    if (examSections?.some((section) => section.id !== activeSectionId && section.type === 'programming' && section.questions.some((item) => item.questionId === qId))) {
      toast.error('This question is already selected in another section.'); return;
    }
    setSelectedQuestions((prev) => {
      const exists = prev.find((item) => item.questionId === qId);
      if (exists) {
        return prev.filter((item) => item.questionId !== qId);
      }
      const fixedPoints = getFixedDifficultyPoints(targetQ?.difficulty);
      return [...prev, { questionId: qId, points: fixedPoints }];
    });
  };

  const totalSelectedPoints = selectedQuestions.reduce((sum, item) => sum + (item.points || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const targetStatus = e.nativeEvent.submitter?.value || assessmentStatus;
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
    if (examSections) {
      for (const section of examSections) {
        if (!section.title.trim() || !section.questions.length) { toast.error('Every section needs a title and at least one question.'); return; }
        if (section.type === 'mcq' && section.questions.some((question) =>
          !question.text.trim() || !Number.isInteger(question.points) || question.points < 1 || question.points > 10000 ||
          question.options.some((option) => !option.text.trim()) ||
          new Set(question.options.map((option) => option.text.trim().toLowerCase())).size !== question.options.length ||
          question.correctOptionIds.length < (question.answerMode === 'multiple' ? 2 : 1))) {
          toast.error(`Check MCQ text, distinct options, marks, and correct answers in ${section.title}.`); return;
        }
      }
    }
    if (!examSections && selectedQuestions.length === 0) {
      toast.error('Please select at least 1 coding challenge for this assessment.');
      return;
    }

    if (audienceMode !== 'institute' && !selectedDeptId) {
      toast.error('Please select a target department.');
      return;
    }
    if (audienceMode === 'batch' && selectedYears.length === 0) {
      toast.error('Please select at least one target batch / passing year.');
      return;
    }

    const audience =
      audienceMode === 'institute'
        ? { scope: 'college', departmentIds: [], passingYears: [], sections: [] }
        : audienceMode === 'department'
          ? { scope: 'departments', departmentIds: [selectedDeptId], passingYears: [], sections: [] }
          : {
              scope: 'departments',
              departmentIds: [selectedDeptId],
              passingYears: selectedYears,
              sections: selectedSections,
            };

    setLoading(true);
    const payload = {
      ...(targetCollege ? { targetCollegeId: targetCollege._id } : {}),
      title,
      description,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      durationMinutes: parseInt(durationMinutes, 10),
      ...(examSections ? { sections: examSections, status: targetStatus } : { questions: selectedQuestions }),
      audience,
      proctoringConfig,
      revealFailedTestCase,
      resultsVisibility,
    };

    try {
      if (isEditing) {
        await teacherService.updateAssessment(id, payload);
        toast.success('Assessment updated successfully.');
      } else {
        await teacherService.createAssessment(payload);
        sessionStorage.removeItem(DRAFT_KEY);
        toast.success(examSections && targetStatus === 'draft' ? 'Assessment draft saved.' : 'Assessment scheduled successfully.');
      }
      navigate(user?.role === 'super_admin' ? '/admin/assessments' : '/teacher/tests');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save assessment.');
    } finally {
      setLoading(false);
    }
  };

  const toggleYear = (yr) => {
    setSelectedYears((prev) => (prev.includes(yr) ? prev.filter((y) => y !== yr) : [...prev, yr]));
  };

  const toggleSection = (sec) => {
    setSelectedSections((prev) => (prev.includes(sec) ? prev.filter((s) => s !== sec) : [...prev, sec]));
  };

  // Compute enrolled passing years & sections dynamically for the selected department + batch year(s)
  const availableYearsForDept =
    (selectedDeptId && audienceOptions.yearsByDepartment?.[selectedDeptId]) ||
    audienceOptions.passingYears ||
    [];

  const availableSectionsForSelection = (() => {
    if (!selectedDeptId || selectedYears.length === 0) return [];
    const set = new Set();
    for (const yr of selectedYears) {
      const list = audienceOptions.sectionsByDeptYear?.[`${selectedDeptId}:${yr}`] || [];
      list.forEach((sec) => set.add(sec));
    }
    return Array.from(set).sort();
  })();

  // Prune any selectedSections that are no longer valid for the chosen department + years
  useEffect(() => {
    setSelectedSections((prev) => {
      const filtered = prev.filter((sec) => availableSectionsForSelection.includes(sec));
      return filtered.length === prev.length ? prev : filtered;
    });
  }, [selectedDeptId, selectedYears, audienceOptions]);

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

        {/* Target Audience & Eligibility */}
        <div className="card space-y-4">
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 border-b border-[#e0dbce] dark:border-[#292524] pb-2 flex items-center gap-2">
            <Users size={16} className="text-amber-700 dark:text-amber-400" />
            Target Audience &amp; Eligibility
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                id: 'institute',
                title: 'Open for All in Institute',
                desc: 'All departments & all batches / passing years',
                icon: Globe,
              },
              {
                id: 'department',
                title: 'Department + All Batches',
                desc: 'Selected department across all years',
                icon: Building2,
              },
              {
                id: 'batch',
                title: 'Department + Specific Batch',
                desc: 'Selected department & specific batch / year',
                icon: Users,
              },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = audienceMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAudienceMode(opt.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-amber-600 dark:border-amber-500 bg-amber-50/50 dark:bg-amber-950/25 ring-1 ring-amber-500/40'
                      : 'border-[#e0dbce] dark:border-[#292524] hover:border-stone-400 dark:hover:border-stone-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon size={15} className={active ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500'} />
                    <span className="text-xs font-bold text-stone-900 dark:text-stone-100">{opt.title}</span>
                  </div>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">{opt.desc}</p>
                </button>
              );
            })}
          </div>

          {audienceMode !== 'institute' && (
            <div className="p-3.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/40 dark:bg-[#1c1917]/40 space-y-3">
              <div className="form-group">
                <label className="label text-xs">Target Department *</label>
                <select
                  value={selectedDeptId}
                  onChange={(e) => setSelectedDeptId(e.target.value)}
                  className="input text-xs font-ibm-mono cursor-pointer"
                >
                  <option value="">Select department...</option>
                  {audienceOptions.departments.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.code ? `[${d.code}] ` : ''}{d.name}
                    </option>
                  ))}
                </select>
              </div>

              {audienceMode === 'batch' && (
                <div className="space-y-3">
                  <div>
                    <label className="label text-xs mb-1.5 block">Select Batch / Passing Year(s) *</label>
                    {availableYearsForDept.length === 0 ? (
                      <p className="text-[11px] font-ibm-mono text-stone-500">
                        No verified students enrolled in this department yet.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {availableYearsForDept.map((yr) => {
                          const checked = selectedYears.includes(yr);
                          return (
                            <button
                              key={yr}
                              type="button"
                              onClick={() => toggleYear(yr)}
                              className={`px-3 py-1 rounded-md text-xs font-ibm-mono border transition-colors cursor-pointer ${
                                checked
                                  ? 'bg-amber-700 dark:bg-amber-600 text-white border-amber-700 dark:border-amber-600 font-bold'
                                  : 'bg-white dark:bg-[#141210] text-stone-700 dark:text-stone-300 border-[#e0dbce] dark:border-[#292524] hover:border-amber-500'
                              }`}
                            >
                              Batch {yr}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {selectedYears.length > 0 && (
                    <div>
                      <label className="label text-xs mb-1.5 block">Sections (Optional — leave empty for all enrolled sections)</label>
                      {availableSectionsForSelection.length === 0 ? (
                        <p className="text-[11px] font-ibm-mono text-stone-500">
                          No specific sections registered for the selected batch year(s) yet.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {availableSectionsForSelection.map((sec) => {
                            const checked = selectedSections.includes(sec);
                            return (
                              <button
                                key={sec}
                                type="button"
                                onClick={() => toggleSection(sec)}
                                className={`px-2.5 py-1 rounded-md text-xs font-ibm-mono border transition-colors cursor-pointer ${
                                  checked
                                    ? 'bg-blue-700 text-white border-blue-700 font-bold'
                                    : 'bg-white dark:bg-[#141210] text-stone-700 dark:text-stone-300 border-[#e0dbce] dark:border-[#292524]'
                                }`}
                              >
                                Sec {sec}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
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

            {/* Reveal first failing test case */}
            <label className="p-3.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/50 dark:bg-[#1c1917]/50 flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={revealFailedTestCase}
                onChange={(e) => setRevealFailedTestCase(e.target.checked)}
                className="mt-1 h-4 w-4 accent-amber-600 rounded cursor-pointer"
              />
              <div>
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block">
                  Reveal First Failing Test Case
                </span>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 leading-relaxed">
                  After a failed submit, students see the input, expected output and their output of the first failing case, including hidden ones. Students could collect hidden cases this way, so leave it off for graded exams.
                </p>
              </div>
            </label>
          </div>
        </div>

        {!examSections && <div className="card space-y-3">
          <h3 className="font-bold">Organize this assessment into sections</h3>
          <p className="text-sm text-stone-500">Choose MCQ or programming for each section. Your selected programming questions will be preserved.</p>
          {['mcq', 'programming'].map((type) => <button key={type} type="button" className="btn-secondary btn-sm mr-2" onClick={() => {
            const first = newSection(type, 1);
            const sections = [first];
            if (legacyQuestions.length) {
              const coding = type === 'programming' ? first : newSection('programming', 2);
              coding.questions = legacyQuestions;
              if (type !== 'programming') sections.push(coding);
            }
            setExamSections(sections); setActiveSectionId(first.id);
          }}>Start with {type === 'mcq' ? 'MCQ' : 'Programming'}</button>)}
        </div>}
        {examSections && <AssessmentSectionBuilder sections={examSections} activeId={activeSectionId} onChange={setExamSections} onSelect={setActiveSectionId} />}
        {(!examSections || activeSection?.type === 'programming') && <>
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
                onClick={() => fetchQuestionsList({ page: 1, append: false, showFeedback: true })}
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

          {/* Pinned Selected Questions Summary (Always Visible on Top) */}
          {selectedQuestions.length > 0 && (
            <div className="p-3.5 rounded-xl border border-amber-400/60 dark:border-amber-700/60 bg-amber-50/60 dark:bg-amber-950/20 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white text-xs font-ibm-mono font-bold">
                    {selectedQuestions.length} Selected
                  </span>
                  <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                    Pinned Challenge Order
                  </span>
                  <span className="text-xs font-ibm-mono text-amber-800 dark:text-amber-300 font-bold">
                    • Total: {totalSelectedPoints} pts
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedQuestions([])}
                  className="text-[11px] font-ibm-mono text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {selectedQuestions.map((item, idx) => {
                  const meta =
                    selectedQuestionDetails[item.questionId] ||
                    availableQuestions.find((q) => q._id === item.questionId);
                  return (
                    <div
                      key={`pinned-${item.questionId}`}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 h-5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-ibm-mono text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                            {meta?.title || `Question (${item.questionId.slice(-6)})`}
                          </p>
                          <p className="text-[10px] font-ibm-mono text-stone-500 truncate">
                            {meta?.difficulty || 'Challenge'}
                            {meta?.tags?.length ? ` • ${meta.tags.slice(0, 3).join(', ')}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800 text-[11px] font-ibm-mono font-bold">
                          {item.points} pts
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleQuestionSelection(item.questionId)}
                          className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-950/50 text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
                          title="Remove from selection"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search & Source Filter Tabs */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 pt-1">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Search across all questions by title or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pl-8 py-1.5 text-xs font-ibm-sans"
              />
            </div>
            <div className="flex items-center gap-1 flex-wrap bg-[#f6f4ee] dark:bg-[#1c1917] p-0.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] self-start lg:self-auto">
              {[
                { key: 'all', label: 'All' },
                { key: 'practice', label: 'Practice / Platform' },
                { key: 'faculty', label: 'Faculty Questions' },
                { key: 'me', label: 'My Questions' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSourceFilter(tab.key)}
                  className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                    sourceFilter === tab.key
                      ? 'bg-amber-600 text-white font-bold shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  {tab.label}
                  {sourceFilter === tab.key && !fetchingQuestions ? ` (${questionPagination.total})` : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty & Topic Filters */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-ibm-mono text-stone-500 mr-1">Difficulty:</span>
              {['', 'Easy', 'Medium', 'Hard'].map((diff) => {
                const active = difficultyFilter === diff;
                const activeClass =
                  diff === 'Easy'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : diff === 'Medium'
                    ? 'bg-amber-600 text-white border-amber-600'
                    : diff === 'Hard'
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-stone-800 dark:bg-stone-200 text-white dark:text-stone-900 border-stone-800 dark:border-stone-200';
                return (
                  <button
                    key={diff || 'all'}
                    type="button"
                    onClick={() => setDifficultyFilter(diff)}
                    className={`px-2.5 py-1 rounded-md text-xs font-ibm-mono border transition-colors cursor-pointer ${
                      active
                        ? `${activeClass} font-bold`
                        : 'bg-white dark:bg-[#141210] text-stone-600 dark:text-stone-400 border-[#e0dbce] dark:border-[#292524] hover:border-amber-500'
                    }`}
                  >
                    {diff || 'All'}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <Tag size={13} className="text-stone-400 flex-shrink-0" />
              <select
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                className="input py-1 px-2.5 text-xs font-ibm-mono min-w-[180px] cursor-pointer"
              >
                <option value="">All Topics / Tags</option>
                {availableTags.map((t) => (
                  <option key={t.tag} value={t.tag}>
                    {t.tag} ({t.count})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {fetchingQuestions ? (
            <div className="rounded-lg border border-[#e0dbce] dark:border-[#292524] overflow-hidden">
              <TableRowsSkeleton rows={5} cols={3} />
            </div>
          ) : availableQuestions.length === 0 ? (
            <div className="p-6 text-center text-xs text-stone-500 font-ibm-mono">
              {searchQuery || sourceFilter !== 'all' || difficultyFilter || tagFilter
                ? 'No questions matched your filters. Try resetting difficulty, topic, or search.'
                : "No questions found in your college bank. Click '+ Create New Question' above."}
            </div>
          ) : (
            <div ref={pickerScrollRef} className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {availableQuestions.map((q) => {
                const isSelected = selectedQuestions.some((item) => item.questionId === q._id);
                const currentItem = selectedQuestions.find((item) => item.questionId === q._id);
                const isMyQuestion =
                  (q.createdBy?._id || q.createdBy)?.toString() === user?._id?.toString();
                const isFacultyQuestion = q.isFaculty || Boolean(q.createdBy);

                return (
                  <div
                    key={q._id}
                    onClick={() => toggleQuestionSelection(q)}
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
                          ) : isFacultyQuestion ? (
                            <span className="text-[10px] text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/40 px-1.5 py-0.2 rounded font-ibm-sans flex items-center gap-1">
                              <User size={10} />
                              {q.postedBy?.name || q.createdBy?.fullName || 'Faculty'}
                              {q.departmentId?.code ? ` (${q.departmentId.code})` : ''}
                            </span>
                          ) : (
                            <span className="text-[10px] text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 px-1.5 py-0.2 rounded font-ibm-mono">
                              Platform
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

              {loadingMoreQuestions && (
                <div className="rounded-lg border border-[#e0dbce] dark:border-[#292524] overflow-hidden">
                  <TableRowsSkeleton rows={3} cols={3} />
                </div>
              )}

              <div ref={pickerSentinelRef} className="h-2" />

              <div className="text-[11px] font-ibm-mono text-stone-400 text-center py-1">
                Loaded {availableQuestions.length} of {questionPagination.total} questions
              </div>
            </div>
          )}
        </div>

        </>}
        {examSections && <div className="card space-y-3">
          <label className="block">Result release
            <select aria-label="Result release" className="input mt-2" value={resultsVisibility} onChange={(event) => setResultsVisibility(event.target.value)}>
              <option value="after_end">After the assessment window ends</option>
              <option value="immediate">Immediately after submission</option>
              <option value="manual">Keep private until I release results</option>
            </select>
          </label>
          <p className="text-sm text-stone-500">To release private results later, edit this assessment and choose immediately after submission.</p>
          <div className="text-sm space-y-1" aria-label="Assessment summary">
            {examSections.map((section) => <p key={section.id}>{section.title}: {section.questions.length} {section.type === 'mcq' ? 'MCQ' : 'programming'} questions · {section.questions.reduce((sum, question) => sum + (Number(question.points) || 0), 0)} marks</p>)}
          </div>
        </div>}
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
          {examSections && isEditing && assessmentStatus !== 'published' && <button type="submit" value="draft" disabled={loading} className="btn-secondary btn-sm">Save Draft</button>}
          {examSections && !isEditing && <button type="submit" value="draft" disabled={loading} className="btn-secondary btn-sm">Save Draft</button>}
          <button
            type="submit"
            value="published"
            disabled={loading}
            className="btn-primary btn-sm flex items-center gap-2 cursor-pointer"
          >
            <Save size={15} />
            {loading ? 'Saving Assessment...' : isEditing && assessmentStatus === 'published' ? 'Update Assessment' : 'Publish & Schedule'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default function TeacherAssessmentFormPage() {
  const { user } = useAuth();
  return user?.role === 'super_admin'
    ? <SuperAdminAssessmentTarget>{(targetCollege) => <AssessmentForm targetCollege={targetCollege} />}</SuperAdminAssessmentTarget>
    : <AssessmentForm />;
}
