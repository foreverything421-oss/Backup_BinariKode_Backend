import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, Clock, Cpu, Copy, Check, CheckCircle2,
  AlertCircle, History, Terminal, User
} from 'lucide-react';
import { studentService } from '@/student/services/studentService';
import toast from 'react-hot-toast';
import CompanyMarks from '../components/CompanyMarks';

const QuestionDetailPage = () => {
  const { id } = useParams();
  const [question, setQuestion] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedIdx, setCopiedIdx] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await studentService.getQuestion(id);
        setQuestion(res.data.data.question);
        setSubmissions(res.data.data.submissions || []);
      } catch (err) {
        toast.error('Failed to load question details.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const getDifficultyBadge = (diff) => {
    switch (diff) {
      case 'Easy':
        return <span className="badge-easy">Easy</span>;
      case 'Medium':
        return <span className="badge-medium">Medium</span>;
      default:
        return <span className="badge-hard">Hard</span>;
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-stone-500 dark:text-stone-400 font-ibm-sans">
        <div className="spinner w-8 h-8 mx-auto mb-2" />
        Loading challenge overview...
      </div>
    );
  }

  if (!question) {
    return (
      <div className="card text-center py-16 font-ibm-sans">
        <h3 className="text-stone-900 dark:text-stone-100 font-bold text-lg">Question not found</h3>
        <p className="text-stone-500 dark:text-stone-400 text-xs mt-1 font-ibm-mono">This challenge may have been archived or unpublished.</p>
        <Link to="/student/questions" className="btn-secondary mt-4 inline-flex">
          Back to Question List
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-16 font-ibm-sans">
      {/* Back button and quick solve banner */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/student/questions"
          className="inline-flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 font-ibm-mono transition-colors"
        >
          <ArrowLeft size={16} /> Back to Catalog
        </Link>

        {/* Action Button */}
        <Link
          to={`/student/workspace/${question._id}`}
          className="btn-primary"
        >
          <Terminal size={16} /> Open Code Workspace
        </Link>
      </div>

      {/* Main Question Card */}
      <div className="card space-y-6">
        {/* Title & Metadata */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            {getDifficultyBadge(question.difficulty)}
            <div className="flex items-center gap-1 text-stone-500 dark:text-stone-400 text-xs font-ibm-mono">
              <Clock size={12} /> 5.0s CPU
            </div>
            <div className="flex items-center gap-1 text-stone-500 dark:text-stone-400 text-xs font-ibm-mono">
              <Cpu size={12} /> 256 MB RAM
            </div>
            {(question.isFaculty || (question.postedBy?.name && question.postedBy.name !== 'Campus Platform')) && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/40 text-xs font-ibm-mono font-medium">
                <User size={12} />
                Authored by {question.postedBy?.name || 'Faculty Member'}
                {question.postedBy?.departmentCode ? ` (${question.postedBy.departmentCode})` : ''}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight">
            {question.title}
          </h1>

          {question.tags?.length > 0 && (
            <div className="flex items-center gap-1.5 mt-3 flex-wrap">
              {question.tags.map((t) => (
                <span
                  key={t}
                  className="text-xs font-ibm-mono bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 px-2.5 py-0.5 rounded-md"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
          {!question.isFaculty && question.companies?.length > 0 && <div className="mt-3 space-y-1">
            <p className="text-xs text-stone-500 dark:text-stone-400">Reported company associations</p>
            <CompanyMarks companies={question.companies} maxVisible={question.companies.length} />
          </div>}
        </div>

        <div className="divider" />

        {/* Problem Statement */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider font-ibm-mono">
            Problem Description
          </h2>
          <div className="text-stone-700 dark:text-stone-300 text-sm leading-relaxed whitespace-pre-wrap font-ibm-sans">
            {question.description}
          </div>
        </div>

        {/* Input & Output Format */}
        {(question.inputFormat || question.outputFormat) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#f6f4ee] dark:bg-[#1c1917] p-4 rounded-xl border border-[#e0dbce] dark:border-[#292524]">
            {question.inputFormat && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold text-stone-700 dark:text-stone-200 uppercase font-ibm-mono">Input Format</h3>
                <p className="text-xs text-stone-600 dark:text-stone-400 whitespace-pre-wrap leading-relaxed">
                  {question.inputFormat}
                </p>
              </div>
            )}
            {question.outputFormat && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold text-stone-700 dark:text-stone-200 uppercase font-ibm-mono">Output Format</h3>
                <p className="text-xs text-stone-600 dark:text-stone-400 whitespace-pre-wrap leading-relaxed">
                  {question.outputFormat}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Constraints */}
        {question.constraints?.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider font-ibm-mono">
              Constraints
            </h2>
            <ul className="list-disc list-inside space-y-1 text-xs font-ibm-mono text-stone-700 dark:text-stone-300 bg-[#f6f4ee] dark:bg-[#1c1917] p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524]">
              {question.constraints.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Sample Examples */}
        {question.examples?.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider font-ibm-mono">
              Examples
            </h2>
            <div className="space-y-4">
              {question.examples.map((ex, idx) => (
                <div key={idx} className="bg-[#f6f4ee] dark:bg-[#1c1917] border border-[#e0dbce] dark:border-[#292524] rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-800 dark:text-amber-400 uppercase font-ibm-mono">
                      Example {idx + 1}
                    </span>
                    <button
                      onClick={() => copyToClipboard(`Input:\n${ex.input}\n\nOutput:\n${ex.output}`, idx)}
                      className="text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 text-xs inline-flex items-center gap-1 font-ibm-mono cursor-pointer"
                    >
                      {copiedIdx === idx ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                      {copiedIdx === idx ? 'Copied' : 'Copy'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-stone-600 dark:text-stone-400 font-semibold block mb-1 font-ibm-mono">Input:</span>
                      <pre className="bg-white dark:bg-[#141210] p-2.5 rounded border border-[#e0dbce] dark:border-[#292524] font-ibm-mono text-stone-800 dark:text-stone-200 whitespace-pre-wrap shadow-2xs">
                        {ex.input}
                      </pre>
                    </div>
                    <div>
                      <span className="text-stone-600 dark:text-stone-400 font-semibold block mb-1 font-ibm-mono">Output:</span>
                      <pre className="bg-white dark:bg-[#141210] p-2.5 rounded border border-[#e0dbce] dark:border-[#292524] font-ibm-mono text-stone-800 dark:text-stone-200 whitespace-pre-wrap shadow-2xs">
                        {ex.output}
                      </pre>
                    </div>
                  </div>

                  {ex.explanation && (
                    <div className="text-xs text-stone-600 dark:text-stone-400 pt-2 border-t border-[#e0dbce] dark:border-[#292524]">
                      <span className="font-semibold text-stone-700 dark:text-stone-300">Explanation: </span>
                      {ex.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Past Submissions Preview */}
      {submissions.length > 0 && (
        <div className="card space-y-3">
          <h2 className="text-xs font-bold text-stone-600 dark:text-stone-300 uppercase tracking-wider flex items-center gap-2 font-ibm-mono">
            <History size={16} className="text-amber-700 dark:text-amber-400" />
            Your Recent Submissions For This Problem
          </h2>
          <div className="divide-y divide-[#e0dbce] dark:divide-[#292524]">
            {submissions.map((sub) => (
              <div key={sub._id} className="py-2.5 flex items-center justify-between text-xs font-ibm-mono">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      sub.status === 'accepted' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-800 dark:text-amber-400'
                    }`}
                  >
                    {sub.status === 'accepted' ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
                    {sub.status}
                  </span>
                  <span className="text-stone-500 dark:text-stone-400 uppercase">({sub.language})</span>
                </div>
                <span className="text-stone-400 dark:text-stone-500">
                  {new Date(sub.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionDetailPage;
