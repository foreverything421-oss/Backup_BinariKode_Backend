import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  FileCheck, ArrowLeft, Shield, Clock,
  BookOpen, Plus, Check, Save,
  RefreshCw, Search, RotateCcw, User, Globe, Building2, Users, X, Tag, GripVertical
} from 'lucide-react';
import { useAuth } from '@/auth/hooks/useAuth';
import teacherService from '@/teacher/services/teacherService';
import { TableRowsSkeleton } from '@/shared/components/DashboardSkeletons';
import toast from 'react-hot-toast';

import SuperAdminAssessmentTarget from '../components/SuperAdminAssessmentTarget';
import AssessmentSectionBuilder from '../components/AssessmentSectionBuilder';
import { newSection } from '../utils/sectionUtils';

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
  const [startMode, setStartMode] = useState('auto'); // 'auto' | 'manual'
  const [allowLateRegistration, setAllowLateRegistration] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [legacyQuestions, setLegacyQuestions] = useState([]);
  const [rounds, setRounds] = useState(null);
  const [activeRoundIdx, setActiveRoundIdx] = useState(0);
  const [examSections, setExamSections] = useState(null);
  const [activeSectionId, setActiveSectionId] = useState(null);
  const currentSections = rounds ? (rounds[activeRoundIdx]?.sections || []) : examSections;
  const setCurrentSections = (updater) => {
    if (rounds) {
      setRounds((prev) => prev.map((r, idx) => {
        if (idx !== activeRoundIdx) return r;
        const next = typeof updater === 'function' ? updater(r.sections || []) : updater;
        return { ...r, sections: next };
      }));
    } else {
      setExamSections(updater);
    }
  };
  const activeSection = currentSections?.find((section) => section.id === activeSectionId);
  const activeSectionType = activeSection?.type || 'programming';
  const activeSectionTypeRef = useRef(activeSectionType);
  useEffect(() => {
    activeSectionTypeRef.current = activeSectionType;
  }, [activeSectionType]);
  const selectedQuestions = currentSections ? (activeSection?.type === 'programming' ? activeSection.questions : []) : legacyQuestions;
  const setSelectedQuestions = (value) => {
    if (!currentSections) return setLegacyQuestions(value);
    setCurrentSections((previous) => previous.map((section) => section.id === activeSectionId && section.type === 'programming'
      ? { ...section, questions: typeof value === 'function' ? value(section.questions) : value } : section));
  }; // [{ questionId, points }]
  const [revealFailedTestCase, setRevealFailedTestCase] = useState(false);
  const [proctoringConfig, setProctoringConfig] = useState({
    maxWarnings: 2,
    forceFullscreen: true,
    disableCopyPaste: true,
    autoSubmitOnViolations: true,
  });
  // Show students the first failing (even hidden) test case after a failed submit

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
          kind: activeSectionTypeRef.current === 'mcq' ? 'mcq' : undefined,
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
  }, [fetchQuestionsList, activeSectionType]);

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
          if (opts.departments?.length > 0) {
            setSelectedDeptId((prev) => prev || user?.departmentId || opts.departments[0]._id);
          }
        }
        const tagList = tagRes?.data?.data?.tags;
        if (Array.isArray(tagList)) {
          setAvailableTags(tagList);
        }

        if (isEditing) {
          const testRes = await teacherService.getAssessment(id);
          const t = testRes.data.data.assessment;
          if (t.rounds?.length) {
            setRounds(t.rounds);
            setActiveRoundIdx(0);
            setExamSections(t.rounds[0].sections || []);
            setActiveSectionId(t.rounds[0].sections?.[0]?.id || null);
          } else if (t.sections?.length) {
            setExamSections(t.sections);
            setActiveSectionId(t.sections[0].id);
          }
          setAssessmentStatus(t.status || 'published');
          setResultsVisibility(t.resultsVisibility || 'after_end');
          setRevealFailedTestCase(Boolean(t.revealFailedTestCase));
          setTitle(t.title || '');
          setDescription(t.description || '');
          setStartTime(t.startTime ? toLocalDateTime(new Date(t.startTime)) : '');
          setEndTime(t.endTime ? toLocalDateTime(new Date(t.endTime)) : '');
          setStartMode(t.startMode === 'manual' ? 'manual' : 'auto');
          setAllowLateRegistration(Boolean(t.registration?.allowLateRegistration));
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
                if (draft.revealFailedTestCase !== undefined) setRevealFailedTestCase(Boolean(draft.revealFailedTestCase));
                if (draft.allowLateRegistration !== undefined) setAllowLateRegistration(Boolean(draft.allowLateRegistration));
                if (draft.proctoringConfig) setProctoringConfig(draft.proctoringConfig);
                if (draft.audienceMode) setAudienceMode(draft.audienceMode);
                if (draft.selectedDeptId) setSelectedDeptId(draft.selectedDeptId);
                if (draft.selectedYears) setSelectedYears(draft.selectedYears);
                if (draft.selectedSections) setSelectedSections(draft.selectedSections);
                setHasRestoredDraft(true);
              }
            } catch {}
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
  }, [id, isEditing, DRAFT_KEY, user?.departmentId]);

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
      revealFailedTestCase,
      allowLateRegistration,
      selectedQuestions: legacyQuestions,
      examSections,
      selectedQuestionDetails,
      proctoringConfig,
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
    revealFailedTestCase,
    allowLateRegistration,
    examSections,
    selectedQuestionDetails,
    proctoringConfig,
    audienceMode,
    selectedDeptId,
    selectedYears,
    selectedSections,
    isEditing,
    DRAFT_KEY,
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

    if (activeSection?.type === 'mcq') {
      const promptText = targetQ.mcq?.prompt || targetQ.description || targetQ.title || '';
      const rawOptions = Array.isArray(targetQ.mcq?.options) ? targetQ.mcq.options : [];
      if (!promptText.trim() || rawOptions.length < 2) {
        toast.error('This MCQ does not have valid options.');
        return;
      }
      setCurrentSections((previous) =>
        previous.map((section) => {
          if (section.id !== activeSectionId || section.type !== 'mcq') return section;
          const exists = section.questions.some((item) => item.sourceQuestionId === qId || item.id === qId);
          if (exists) {
            return { ...section, questions: section.questions.filter((item) => item.sourceQuestionId !== qId && item.id !== qId) };
          }
          const idMap = new Map();
          const mappedOptions = rawOptions.map((opt) => {
            const nextId = crypto.randomUUID();
            idMap.set(opt.id, nextId);
            return { id: nextId, text: opt.text };
          });
          const mappedCorrect = (Array.isArray(targetQ.mcq?.correctOptionIds) ? targetQ.mcq.correctOptionIds : [])
            .map((oldId) => idMap.get(oldId))
            .filter(Boolean);
          return {
            ...section,
            questions: [
              ...section.questions,
              {
                id: crypto.randomUUID(),
                sourceQuestionId: qId,
                text: promptText,
                points: 20,
                answerMode: targetQ.mcq?.multipleCorrect ? 'multiple' : 'single',
                options: mappedOptions,
                correctOptionIds: mappedCorrect,
              },
            ],
          };
        })
      );
      return;
    }

    if (currentSections?.some((section) => section.id !== activeSectionId && section.type === 'programming' && section.questions.some((item) => item.questionId === qId))) {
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

  // Drag a pinned question up or down to change the order students see
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);
  const moveSelectedQuestion = (from, to) => {
    if (from === null || to === null || from === to) return;
    setSelectedQuestions((prev) => { const next = [...prev]; const [moved] = next.splice(from, 1); next.splice(to, 0, moved); return next; });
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
    const sectionsToValidate = rounds
      ? rounds.flatMap((r) => (r.sections || []).map((s) => ({ ...s, _roundNumber: r.roundNumber })))
      : examSections;
    if (sectionsToValidate) {
      for (const section of sectionsToValidate) {
        if (!section.title.trim() || !section.questions.length) {
          toast.error(
            section._roundNumber
              ? `Round ${section._roundNumber} (${section.title || 'Section'}) needs a title and at least one question.`
              : 'Every section needs a title and at least one question.'
          );
          return;
        }
        if (section.type === 'mcq' && section.questions.some((question) =>
          !question.text.trim() || !Number.isInteger(question.points) || question.points < 1 || question.points > 10000 ||
          question.options.some((option) => !option.text.trim()) ||
          new Set(question.options.map((option) => option.text.trim().toLowerCase())).size !== question.options.length ||
          question.correctOptionIds.length < (question.answerMode === 'multiple' ? 2 : 1))) {
          toast.error(`Check MCQ text, distinct options, marks, and correct answers in ${section.title}.`); return;
        }
      }
    }
    if (!sectionsToValidate && selectedQuestions.length === 0) {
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
              sections: validSelectedSections,
            };

    setLoading(true);
    const payload = {
      ...(targetCollege ? { targetCollegeId: targetCollege._id } : {}),
      title,
      description,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      startMode,
      durationMinutes: parseInt(durationMinutes, 10),
      ...(rounds
        ? { rounds, status: targetStatus }
        : examSections
          ? { sections: examSections, status: targetStatus }
          : { questions: selectedQuestions }),
      audience,
      registration: { allowLateRegistration },
      proctoringConfig,
      resultsVisibility,
      revealFailedTestCase,
      allowLateRegistration,
    };

    try {
      if (isEditing) {
        await teacherService.updateAssessment(id, payload);
        toast.success('Assessment updated successfully.');
      } else {
        await teacherService.createAssessment(payload);
        sessionStorage.removeItem(DRAFT_KEY);
        toast.success((rounds || examSections) && targetStatus === 'draft' ? 'Assessment draft saved.' : 'Assessment scheduled successfully.');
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

  const validSelectedSections = selectedSections.filter((sec) => availableSectionsForSelection.includes(sec));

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
              <label className="label">
                {rounds ? 'Total Duration (All Rounds)' : 'Duration (Minutes) *'}
              </label>
              <input
                type="number"
                min={5}
                max={3600}
                required
                disabled={Boolean(rounds)}
                value={
                  rounds
                    ? rounds.reduce((sum, r) => sum + (Number(r.durationMinutes) || Number(durationMinutes) || 60), 0)
                    : durationMinutes
                }
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="input font-ibm-mono text-xs disabled:opacity-70"
              />
              <span className="text-[11px] text-stone-400 dark:text-stone-500 mt-0.5">
                {rounds
                  ? 'Auto-calculated sum of all round durations'
                  : 'Allotted timer once student begins (e.g. 60 mins)'}
              </span>
            </div>
          </div>

          <label className="mt-2 p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/50 dark:bg-[#1c1917]/50 flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={startMode === 'auto'}
              onChange={(e) => setStartMode(e.target.checked ? 'auto' : 'manual')}
              className="mt-0.5 h-4 w-4 accent-amber-600 rounded cursor-pointer"
            />
            <div>
              <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block">
                Auto-start at scheduled start time
              </span>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                When checked, students can enter automatically at Start Date &amp; Time. Uncheck to start manually using the &quot;Start Now&quot; button.
              </p>
            </div>
          </label>

          <label className="mt-2 p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/50 dark:bg-[#1c1917]/50 flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={allowLateRegistration}
              onChange={(e) => setAllowLateRegistration(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-amber-600 rounded cursor-pointer"
            />
            <div>
              <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block">
                Allow students to register anytime (even after scheduled start time)
              </span>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                Students can register for this assessment at any point before End Date &amp; Time.
              </p>
            </div>
          </label>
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
                            const checked = validSelectedSections.includes(sec);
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

            {/* Reveal First Failed Hidden Test Case */}
            <label className="p-3.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/50 dark:bg-[#1c1917]/50 flex items-start gap-3 cursor-pointer select-none md:col-span-2">
              <input
                type="checkbox"
                checked={revealFailedTestCase}
                onChange={(e) => setRevealFailedTestCase(e.target.checked)}
                className="mt-1 h-4 w-4 accent-amber-600 rounded cursor-pointer"
              />
              <div>
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block">
                  Reveal First Failed Hidden Test Case
                </span>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 leading-relaxed">
                  When enabled, if a student&apos;s submission fails a hidden test case, the first failing case&apos;s input, expected output, and actual output are shown for debugging.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Multi-Round Configuration */}
        <div className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e0dbce] dark:border-[#292524] pb-2">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">Assessment Rounds</h3>
              <p className="text-xs text-stone-500">
                Optional: split this assessment into multiple elimination rounds with per-round questions and top-N qualification.
              </p>
            </div>
            {!rounds ? (
              <button
                type="button"
                className="btn-secondary btn-sm cursor-pointer"
                onClick={() => {
                  const baseSections = examSections?.length
                    ? examSections.map((s) => ({ ...s }))
                    : [{ ...newSection('programming', 1), questions: legacyQuestions }];
                  setRounds([
                    {
                      roundNumber: 1,
                      title: 'Round 1',
                      durationMinutes: Number(durationMinutes) || 60,
                      qualifyFromPrevious: null,
                      sections: baseSections,
                      qualifiedStudentIds: [],
                      status: 'active',
                      startMode: 'auto',
                      startTime: null,
                    },
                  ]);
                  setActiveRoundIdx(0);
                  setActiveSectionId(baseSections[0]?.id || null);
                }}
              >
                + Enable Rounds
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={rounds.length >= 10}
                  className="btn-secondary btn-sm cursor-pointer"
                  onClick={() => {
                    const nextNum = rounds.length + 1;
                    const sec = newSection('programming', 1);
                    setRounds((prev) => [
                      ...prev,
                      {
                        roundNumber: nextNum,
                        title: `Round ${nextNum}`,
                        durationMinutes: Number(durationMinutes) || 60,
                        qualifyFromPrevious: 10,
                        sections: [sec],
                        qualifiedStudentIds: [],
                        status: 'pending',
                        startMode: 'auto',
                        startTime: null,
                      },
                    ]);
                    setActiveRoundIdx(rounds.length);
                    setActiveSectionId(sec.id);
                  }}
                >
                  + Add Round
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm text-red-600 cursor-pointer"
                  onClick={() => {
                    setExamSections(rounds[0]?.sections || null);
                    setActiveSectionId(rounds[0]?.sections?.[0]?.id || null);
                    setRounds(null);
                    setActiveRoundIdx(0);
                  }}
                >
                  Disable Rounds
                </button>
              </div>
            )}
          </div>

          {rounds && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {rounds.map((r, idx) => (
                  <button
                    key={r.roundNumber}
                    type="button"
                    onClick={() => {
                      setActiveRoundIdx(idx);
                      setActiveSectionId(r.sections?.[0]?.id || null);
                    }}
                    className={`${activeRoundIdx === idx ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} cursor-pointer`}
                  >
                    Round {r.roundNumber}: {r.title}
                  </button>
                ))}
              </div>

              {rounds[activeRoundIdx] && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-lg bg-stone-50 dark:bg-stone-900/40 border border-[#e0dbce] dark:border-[#292524]">
                  <label className="text-xs font-semibold block">
                    Round Title
                    <input
                      type="text"
                      className="input w-full mt-1 text-xs"
                      value={rounds[activeRoundIdx].title}
                      onChange={(e) =>
                        setRounds((prev) =>
                          prev.map((r, idx) => (idx === activeRoundIdx ? { ...r, title: e.target.value } : r))
                        )
                      }
                    />
                  </label>
                  <label className="text-xs font-semibold block">
                    Round Duration (mins, optional)
                    <input
                      type="number"
                      min={5}
                      max={360}
                      placeholder={String(durationMinutes)}
                      className="input w-full mt-1 text-xs font-ibm-mono"
                      value={rounds[activeRoundIdx].durationMinutes ?? ''}
                      onChange={(e) =>
                        setRounds((prev) =>
                          prev.map((r, idx) =>
                            idx === activeRoundIdx
                              ? { ...r, durationMinutes: e.target.value === '' ? null : Number(e.target.value) }
                              : r
                          )
                        )
                      }
                    />
                  </label>
                  {activeRoundIdx > 0 && (
                    <label className="text-xs font-semibold block">
                      Qualify Top N from Round {activeRoundIdx}
                      <input
                        type="number"
                        min={1}
                        max={10000}
                        className="input w-full mt-1 text-xs font-ibm-mono"
                        value={rounds[activeRoundIdx].qualifyFromPrevious ?? ''}
                        onChange={(e) =>
                          setRounds((prev) =>
                            prev.map((r, idx) =>
                              idx === activeRoundIdx
                                ? {
                                    ...r,
                                    qualifyFromPrevious: e.target.value === '' ? null : Number(e.target.value),
                                  }
                                : r
                            )
                          )
                        }
                      />
                    </label>
                  )}

                  <div className="md:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#e0dbce]/70 dark:border-[#292524]">
                    <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={(rounds[activeRoundIdx].startMode || 'auto') === 'auto'}
                        onChange={(e) =>
                          setRounds((prev) =>
                            prev.map((r, idx) =>
                              idx === activeRoundIdx
                                ? { ...r, startMode: e.target.checked ? 'auto' : 'manual' }
                                : r
                            )
                          )
                        }
                        className="h-4 w-4 accent-amber-600 rounded cursor-pointer"
                      />
                      <span>Auto-start this round (uncheck for manual &quot;Start Round Now&quot;)</span>
                    </label>

                    {(rounds[activeRoundIdx].startMode || 'auto') === 'auto' && (
                      <label className="flex items-center gap-2 text-xs font-semibold">
                        <span className="text-stone-500">Round Start Time (optional):</span>
                        <input
                          type="datetime-local"
                          className="input text-xs py-1 px-2 font-ibm-mono w-auto"
                          value={
                            rounds[activeRoundIdx].startTime
                              ? toLocalDateTime(new Date(rounds[activeRoundIdx].startTime))
                              : ''
                          }
                          onChange={(e) =>
                            setRounds((prev) =>
                              prev.map((r, idx) =>
                                idx === activeRoundIdx
                                  ? {
                                      ...r,
                                      startTime: e.target.value ? new Date(e.target.value).toISOString() : null,
                                    }
                                  : r
                              )
                            )
                          }
                        />
                      </label>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {!currentSections && <div className="card space-y-3">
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
        {currentSections && <AssessmentSectionBuilder sections={currentSections} activeId={activeSectionId} onChange={setCurrentSections} onSelect={setActiveSectionId} />}
        {/* Question Pool Selector */}
        <div className="card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#e0dbce] dark:border-[#292524] pb-2">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <BookOpen size={16} className="text-amber-700 dark:text-amber-400" />
                {activeSection?.type === 'mcq'
                  ? `Select Platform MCQs (${activeSection.questions.length} in section)`
                  : `Select Questions (${selectedQuestions.length} selected)`}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                {activeSection?.type === 'mcq'
                  ? 'Pick verified MCQs from the platform bank to add into the active MCQ section.'
                  : 'Choose challenges authored across your department & college faculty.'}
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
                      draggable
                      onDragStart={() => setDragIndex(idx)}
                      onDragOver={(e) => { e.preventDefault(); setOverIndex(idx); }}
                      onDrop={(e) => { e.preventDefault(); moveSelectedQuestion(dragIndex, idx); setDragIndex(null); setOverIndex(null); }}
                      onDragEnd={() => { setDragIndex(null); setOverIndex(null); }}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white dark:bg-[#141210] border cursor-grab active:cursor-grabbing ${overIndex === idx && dragIndex !== null && dragIndex !== idx ? 'border-amber-500 ring-1 ring-amber-500' : 'border-[#e0dbce] dark:border-[#292524]'} ${dragIndex === idx ? 'opacity-50' : ''}`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GripVertical size={14} className="text-stone-400 flex-shrink-0" aria-hidden="true" />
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
                const isSelected = activeSection?.type === 'mcq'
                  ? (activeSection.questions || []).some((item) => item.sourceQuestionId === q._id || item.id === q._id)
                  : selectedQuestions.some((item) => item.questionId === q._id);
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

        {currentSections && <div className="card space-y-3">
          <label className="block">Result release
            <select aria-label="Result release" className="input mt-2" value={resultsVisibility} onChange={(event) => setResultsVisibility(event.target.value)}>
              <option value="after_end">After the assessment window ends</option>
              <option value="immediate">Immediately after submission</option>
              <option value="manual">Keep private until I release results</option>
            </select>
          </label>
          <p className="text-sm text-stone-500">To release private results later, edit this assessment and choose immediately after submission.</p>
          <div className="text-sm space-y-1" aria-label="Assessment summary">
            {(rounds ? rounds.flatMap((r) => (r.sections || []).map((s) => ({ ...s, _roundNumber: r.roundNumber }))) : currentSections).map((section) => (
              <p key={`${section._roundNumber || 's'}-${section.id}`}>
                {section._roundNumber ? `Round ${section._roundNumber} · ` : ''}
                {section.title}: {section.questions.length} {section.type === 'mcq' ? 'MCQ' : 'programming'} questions · {section.questions.reduce((sum, question) => sum + (Number(question.points) || 0), 0)} marks
              </p>
            ))}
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
          {currentSections && isEditing && assessmentStatus !== 'published' && <button type="submit" value="draft" disabled={loading} className="btn-secondary btn-sm">Save Draft</button>}
          {currentSections && !isEditing && <button type="submit" value="draft" disabled={loading} className="btn-secondary btn-sm">Save Draft</button>}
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
