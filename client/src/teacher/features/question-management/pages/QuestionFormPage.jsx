import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Terminal, Plus, Trash2, ArrowLeft, Save,
  Code2, Clock, Cpu, CheckSquare
} from 'lucide-react';
import { teacherService } from '@/teacher/services/teacherService';
import toast from 'react-hot-toast';

const DEFAULT_JAVA_STARTER = `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // Write your solution here
    }
}`;

const DEFAULT_PYTHON_STARTER = `# Write your solution here
import sys

def main():
    pass

if __name__ == "__main__":
    main()`;

const DEFAULT_CPP_STARTER = `#include <iostream>
using namespace std;

int main() {
    // Write your solution here
    return 0;
}`;

const QuestionFormPage = ({ questionService = teacherService, basePath = '/teacher/questions' }) => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [activeLang, setActiveLang] = useState('java');

  const [formData, setFormData] = useState({
    kind: 'programming',
    title: '',
    difficulty: 'Easy',
    status: 'published',
    tagsInput: '',
    description: '',
    mcq: {
      prompt: '',
      multipleCorrect: false,
      options: [
        { id: 'opt-1', text: '' },
        { id: 'opt-2', text: '' },
        { id: 'opt-3', text: '' },
        { id: 'opt-4', text: '' },
      ],
      correctOptionIds: [],
      explanation: '',
    },
    inputFormat: '',
    outputFormat: '',
    constraints: ['1 <= n <= 10^5'],
    examples: [
      {
        input: '4\n2 7 11 15\n9',
        output: '0 1',
        explanation: 'nums[0] + nums[1] = 2 + 7 = 9',
      },
    ],
    testCases: [
      { input: '4\n2 7 11 15\n9', expectedOutput: '0 1', isHidden: false },
      { input: '3\n3 2 4\n6', expectedOutput: '1 2', isHidden: true },
    ],
    starterCode: {
      java: DEFAULT_JAVA_STARTER,
      python: DEFAULT_PYTHON_STARTER,
      cpp: DEFAULT_CPP_STARTER,
      c: '',
    },
    timeLimitMs: 5000,
    memoryLimitKb: 262144,
  });

  useEffect(() => {
    if (isEditing) {
      const fetchQuestion = async () => {
        try {
          const res = await questionService.getQuestion(id);
          const q = res.data.data;
          setFormData({
            kind: q.kind === 'mcq' ? 'mcq' : 'programming',
            title: q.title || '',
            difficulty: q.difficulty || 'Easy',
            status: q.status || 'published',
            tagsInput: (q.tags || []).join(', '),
            description: q.description || '',
            mcq: q.mcq ? {
              prompt: q.mcq.prompt || q.description || '',
              multipleCorrect: Boolean(q.mcq.multipleCorrect),
              options: q.mcq.options?.length ? q.mcq.options : [
                { id: 'opt-1', text: '' },
                { id: 'opt-2', text: '' },
              ],
              correctOptionIds: Array.isArray(q.mcq.correctOptionIds) ? q.mcq.correctOptionIds : [],
              explanation: q.mcq.explanation || '',
            } : {
              prompt: '',
              multipleCorrect: false,
              options: [
                { id: 'opt-1', text: '' },
                { id: 'opt-2', text: '' },
                { id: 'opt-3', text: '' },
                { id: 'opt-4', text: '' },
              ],
              correctOptionIds: [],
              explanation: '',
            },
            inputFormat: q.inputFormat || '',
            outputFormat: q.outputFormat || '',
            constraints: q.constraints?.length ? q.constraints : [''],
            examples: q.examples?.length ? q.examples : [{ input: '', output: '', explanation: '' }],
            testCases: q.testCases?.length ? q.testCases : [{ input: '', expectedOutput: '', isHidden: false }],
            starterCode: {
              java: q.starterCode?.java || DEFAULT_JAVA_STARTER,
              python: q.starterCode?.python || DEFAULT_PYTHON_STARTER,
              cpp: q.starterCode?.cpp || DEFAULT_CPP_STARTER,
              c: q.starterCode?.c || '',
            },
            timeLimitMs: q.timeLimitMs || 5000,
            memoryLimitKb: q.memoryLimitKb || 262144,
          });
        } catch {
          toast.error('Failed to load question details.');
          navigate(basePath);
        } finally {
          setLoading(false);
        }
      };
      fetchQuestion();
    }
  }, [id, isEditing, navigate, questionService, basePath]);

  // Handlers for dynamic lists
  const handleAddConstraint = () => {
    setFormData((p) => ({ ...p, constraints: [...p.constraints, ''] }));
  };

  const handleConstraintChange = (idx, val) => {
    setFormData((p) => {
      const updated = [...p.constraints];
      updated[idx] = val;
      return { ...p, constraints: updated };
    });
  };

  const handleRemoveConstraint = (idx) => {
    setFormData((p) => ({ ...p, constraints: p.constraints.filter((_, i) => i !== idx) }));
  };

  const handleAddExample = () => {
    setFormData((p) => ({
      ...p,
      examples: [...p.examples, { input: '', output: '', explanation: '' }],
    }));
  };

  const handleExampleChange = (idx, field, val) => {
    setFormData((p) => {
      const updated = [...p.examples];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...p, examples: updated };
    });
  };

  const handleRemoveExample = (idx) => {
    setFormData((p) => ({ ...p, examples: p.examples.filter((_, i) => i !== idx) }));
  };

  const handleAddTestCase = () => {
    setFormData((p) => ({
      ...p,
      testCases: [...p.testCases, { input: '', expectedOutput: '', isHidden: true }],
    }));
  };

  const handleTestCaseChange = (idx, field, val) => {
    setFormData((p) => {
      const updated = [...p.testCases];
      updated[idx] = { ...updated[idx], [field]: val, ...(field === 'disclosure' ? { isHidden: val !== 'public_sample' } : {}) };
      return { ...p, testCases: updated };
    });
  };

  const handleRemoveTestCase = (idx) => {
    setFormData((p) => ({ ...p, testCases: p.testCases.filter((_, i) => i !== idx) }));
  };

  const handleSubmit = async (overrideStatus) => {
    if (!formData.title.trim() || formData.title.trim().length < 3) {
      toast.error('Please enter a question title (at least 3 characters).');
      return;
    }

    const isMcq = formData.kind === 'mcq';
    if (isMcq) {
      const prompt = (formData.mcq.prompt || formData.description || '').trim();
      if (prompt.length < 10) {
        toast.error('MCQ prompt must be at least 10 characters.');
        return;
      }
      const validOptions = formData.mcq.options
        .map((o) => ({ id: o.id, text: o.text.trim() }))
        .filter((o) => o.text);
      if (validOptions.length < 2) {
        toast.error('MCQ must have at least 2 non-empty options.');
        return;
      }
      const validIds = new Set(validOptions.map((o) => o.id));
      const correctIds = formData.mcq.correctOptionIds.filter((cid) => validIds.has(cid));
      if (formData.mcq.multipleCorrect ? correctIds.length < 2 : correctIds.length !== 1) {
        toast.error(
          formData.mcq.multipleCorrect
            ? 'Select at least 2 correct options.'
            : 'Select 1 correct option.'
        );
        return;
      }
    } else if (!formData.description.trim() || formData.description.trim().length < 10) {
      toast.error('Please write a question description (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    const tags = formData.tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const payload = isMcq
      ? {
          kind: 'mcq',
          title: formData.title.trim(),
          difficulty: formData.difficulty,
          status: overrideStatus || formData.status,
          tags,
          description: (formData.mcq.prompt || formData.description).trim(),
          mcq: {
            prompt: (formData.mcq.prompt || formData.description).trim(),
            multipleCorrect: Boolean(formData.mcq.multipleCorrect),
            options: formData.mcq.options
              .map((o) => ({ id: o.id, text: o.text.trim() }))
              .filter((o) => o.text),
            correctOptionIds: formData.mcq.correctOptionIds,
            explanation: formData.mcq.explanation.trim(),
          },
        }
      : {
          kind: 'programming',
          title: formData.title.trim(),
          difficulty: formData.difficulty,
          status: overrideStatus || formData.status,
          tags,
          description: formData.description.trim(),
          inputFormat: formData.inputFormat.trim(),
          outputFormat: formData.outputFormat.trim(),
          constraints: formData.constraints.map((c) => c.trim()).filter(Boolean),
          examples: formData.examples.filter((e) => e.input && e.output),
          testCases: formData.testCases.filter((tc) => tc.input && tc.expectedOutput),
          starterCode: formData.starterCode,
          timeLimitMs: Number(formData.timeLimitMs) || 5000,
          memoryLimitKb: Number(formData.memoryLimitKb) || 262144,
        };

    try {
      if (isEditing) {
        await questionService.updateQuestion(id, payload);
        toast.success('Question updated successfully!');
      } else {
        await questionService.createQuestion(payload);
        toast.success('Question created successfully!');
      }
      navigate(basePath);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to save question.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-stone-500 font-ibm-sans">
        <div className="spinner w-8 h-8 mx-auto mb-2" />
        Loading question form...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-16 font-ibm-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e0dbce] dark:border-[#292524] pb-5">
        <div className="flex items-center gap-3">
          <Link
            to={basePath}
            className="p-2 rounded-lg bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-[#edeae1] dark:hover:bg-[#1c1917] transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2 tracking-tight">
              {formData.kind === 'mcq' ? (
                <CheckSquare className="text-amber-700 dark:text-amber-400" size={24} />
              ) : (
                <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
              )}
              {isEditing
                ? formData.kind === 'mcq' ? 'Edit MCQ Question' : 'Edit Coding Challenge'
                : formData.kind === 'mcq' ? 'Create New MCQ Question' : 'Create New Coding Challenge'}
            </h2>
            <p className="text-stone-600 dark:text-stone-400 text-xs mt-0.5">
              {formData.kind === 'mcq'
                ? 'Author multiple-choice questions for your organisation question bank and assessments.'
                : 'Specify problem details, constraints, sample examples, and test cases for automated sandbox evaluation.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit('draft')}
            className="btn-secondary text-xs"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit(isEditing ? formData.status : 'published')}
            className="btn-primary text-xs"
          >
            <Save size={14} />
            {isEditing ? 'Save Changes' : 'Publish Question'}
          </button>
        </div>
      </div>

      {/* Main Form Sections */}
      <div className="space-y-6">
        {/* Basic Info Card */}
        <div className="card shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider font-ibm-mono">
              1. Problem Overview
            </h3>
            <div className="inline-flex rounded-lg border border-[#e0dbce] dark:border-[#292524] p-0.5 bg-[#f6f4ee] dark:bg-[#1c1917]">
              <button
                type="button"
                onClick={() => setFormData((p) => ({ ...p, kind: 'programming' }))}
                className={`px-3 py-1 rounded-md text-xs font-ibm-mono font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  formData.kind !== 'mcq'
                    ? 'bg-amber-700 dark:bg-amber-600 text-white'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                <Code2 size={13} /> Coding Challenge
              </button>
              <button
                type="button"
                onClick={() => setFormData((p) => ({ ...p, kind: 'mcq' }))}
                className={`px-3 py-1 rounded-md text-xs font-ibm-mono font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  formData.kind === 'mcq'
                    ? 'bg-amber-700 dark:bg-amber-600 text-white'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                <CheckSquare size={13} /> MCQ Question
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 form-group">
              <label className="label">Question Title <span className="text-red-600">*</span></label>
              <input
                type="text"
                required
                placeholder="e.g. Reverse Linked List"
                value={formData.title}
                onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                className="input"
              />
            </div>

            <div className="form-group">
              <label className="label">Difficulty</label>
              <select
                value={formData.difficulty}
                onChange={(e) => setFormData((p) => ({ ...p, difficulty: e.target.value }))}
                className="input cursor-pointer font-medium font-ibm-mono text-xs"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Tags (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. arrays, two-pointers, hash-table"
                value={formData.tagsInput}
                onChange={(e) => setFormData((p) => ({ ...p, tagsInput: e.target.value }))}
                className="input text-xs font-ibm-mono"
              />
            </div>

            <div className="form-group">
              <label className="label">Publication Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
                className="input cursor-pointer font-ibm-mono text-xs"
              >
                <option value="published">Published (Visible in catalog)</option>
                <option value="draft">Draft (Private to author)</option>
                <option value="archived">Archived (Closed)</option>
              </select>
            </div>
          </div>

          {formData.kind === 'mcq' ? (
            <>
              <div className="form-group">
                <label className="label">MCQ Question Prompt <span className="text-red-600">*</span></label>
                <textarea
                  rows={4}
                  required
                  placeholder="Write the MCQ question statement..."
                  value={formData.mcq.prompt}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      description: e.target.value,
                      mcq: { ...p.mcq, prompt: e.target.value },
                    }))
                  }
                  className="input font-ibm-sans text-sm leading-relaxed"
                />
              </div>

              <div className="space-y-3 pt-2 border-t border-[#e0dbce] dark:border-[#292524]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="label !mb-0">Options & Correct Answer(s) <span className="text-red-600">*</span></label>
                  <select
                    value={formData.mcq.multipleCorrect ? 'multiple' : 'single'}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        mcq: {
                          ...p.mcq,
                          multipleCorrect: e.target.value === 'multiple',
                          correctOptionIds: [],
                        },
                      }))
                    }
                    className="input !w-auto !py-1 text-xs font-ibm-mono"
                  >
                    <option value="single">One correct answer</option>
                    <option value="multiple">Multiple correct answers</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {formData.mcq.options.map((opt, idx) => (
                    <div key={opt.id} className="flex items-center gap-2">
                      <input
                        type={formData.mcq.multipleCorrect ? 'checkbox' : 'radio'}
                        name="teacher-mcq-correct"
                        checked={formData.mcq.correctOptionIds.includes(opt.id)}
                        onChange={() =>
                          setFormData((p) => {
                            const next = p.mcq.multipleCorrect
                              ? p.mcq.correctOptionIds.includes(opt.id)
                                ? p.mcq.correctOptionIds.filter((cid) => cid !== opt.id)
                                : [...p.mcq.correctOptionIds, opt.id]
                              : [opt.id];
                            return { ...p, mcq: { ...p.mcq, correctOptionIds: next } };
                          })
                        }
                        aria-label={`Option ${idx + 1} is correct`}
                      />
                      <input
                        type="text"
                        placeholder={`Option ${idx + 1}`}
                        value={opt.text}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            mcq: {
                              ...p.mcq,
                              options: p.mcq.options.map((o) =>
                                o.id === opt.id ? { ...o, text: e.target.value } : o
                              ),
                            },
                          }))
                        }
                        className="input flex-1 min-w-0 !py-1.5 text-sm"
                      />
                      <button
                        type="button"
                        disabled={formData.mcq.options.length <= 2}
                        onClick={() =>
                          setFormData((p) => ({
                            ...p,
                            mcq: {
                              ...p.mcq,
                              options: p.mcq.options.filter((o) => o.id !== opt.id),
                              correctOptionIds: p.mcq.correctOptionIds.filter((cid) => cid !== opt.id),
                            },
                          }))
                        }
                        className="btn-secondary btn-sm !py-1.5 !px-2 text-xs"
                        title="Remove option"
                      >
                        −
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-500">
                    {formData.mcq.multipleCorrect
                      ? 'Select at least 2 correct options.'
                      : 'Select the single correct option.'}
                  </span>
                  <button
                    type="button"
                    disabled={formData.mcq.options.length >= 10}
                    onClick={() =>
                      setFormData((p) => ({
                        ...p,
                        mcq: {
                          ...p.mcq,
                          options: [
                            ...p.mcq.options,
                            { id: `opt-${crypto.randomUUID().slice(0, 8)}`, text: '' },
                          ],
                        },
                      }))
                    }
                    className="btn-secondary btn-sm text-xs"
                  >
                    + Add Option
                  </button>
                </div>

                <div className="form-group pt-1">
                  <label className="label">Explanation (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="Explain why the correct answer is right..."
                    value={formData.mcq.explanation}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        mcq: { ...p.mcq, explanation: e.target.value },
                      }))
                    }
                    className="input text-xs"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="form-group">
              <label className="label">Problem Description & Statement <span className="text-red-600">*</span></label>
              <textarea
                rows={6}
                required
                placeholder="Describe the problem, input specifications, and expected behavior in detail..."
                value={formData.description}
                onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                className="input font-ibm-sans text-sm leading-relaxed"
              />
            </div>
          )}
        </div>

        {formData.kind !== 'mcq' && (
          <>
        {/* Input/Output Formats & Constraints */}
        <div className="card shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider font-ibm-mono">
            2. Input / Output & Constraints
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Input Format</label>
              <textarea
                rows={3}
                placeholder="e.g. First line contains an integer T, the number of test cases..."
                value={formData.inputFormat}
                onChange={(e) => setFormData((p) => ({ ...p, inputFormat: e.target.value }))}
                className="input text-xs font-ibm-mono"
              />
            </div>

            <div className="form-group">
              <label className="label">Output Format</label>
              <textarea
                rows={3}
                placeholder="e.g. For each test case, print the result on a new line..."
                value={formData.outputFormat}
                onChange={(e) => setFormData((p) => ({ ...p, outputFormat: e.target.value }))}
                className="input text-xs font-ibm-mono"
              />
            </div>
          </div>

          {/* Constraints List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="label mb-0">Constraints</label>
              <button
                type="button"
                onClick={handleAddConstraint}
                className="text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 text-xs font-semibold inline-flex items-center gap-1 font-ibm-mono cursor-pointer"
              >
                <Plus size={13} /> Add Constraint
              </button>
            </div>

            <div className="space-y-2">
              {formData.constraints.map((c, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 1 <= nums.length <= 10^4"
                    value={c}
                    onChange={(e) => handleConstraintChange(idx, e.target.value)}
                    className="input font-ibm-mono text-xs py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveConstraint(idx)}
                    className="p-1.5 text-stone-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Examples Section */}
        <div className="card shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider font-ibm-mono">
              3. Sample Examples (Visible in problem statement)
            </h3>
            <button
              type="button"
              onClick={handleAddExample}
              className="text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 text-xs font-semibold inline-flex items-center gap-1 font-ibm-mono cursor-pointer"
            >
              <Plus size={14} /> Add Example
            </button>
          </div>

          <div className="space-y-4">
            {formData.examples.map((ex, idx) => (
              <div key={idx} className="p-4 bg-[#f6f4ee] dark:bg-[#1c1917] border border-[#e0dbce] dark:border-[#292524] rounded-xl space-y-3 relative">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-800 dark:text-amber-400 uppercase font-ibm-mono">
                    Example {idx + 1}
                  </span>
                  {formData.examples.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveExample(idx)}
                      className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="form-group">
                    <label className="text-xs text-stone-600 dark:text-stone-400 font-ibm-mono">Input</label>
                    <textarea
                      rows={2}
                      placeholder="Sample Input"
                      value={ex.input}
                      onChange={(e) => handleExampleChange(idx, 'input', e.target.value)}
                      className="input font-ibm-mono text-xs"
                    />
                  </div>
                  <div className="form-group">
                    <label className="text-xs text-stone-600 dark:text-stone-400 font-ibm-mono">Output</label>
                    <textarea
                      rows={2}
                      placeholder="Sample Output"
                      value={ex.output}
                      onChange={(e) => handleExampleChange(idx, 'output', e.target.value)}
                      className="input font-ibm-mono text-xs"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="text-xs text-stone-600 dark:text-stone-400 font-ibm-mono">Explanation (Optional)</label>
                  <input
                    type="text"
                    placeholder="Brief explanation of this case..."
                    value={ex.explanation}
                    onChange={(e) => handleExampleChange(idx, 'explanation', e.target.value)}
                    className="input text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Test Cases (For Automated Evaluation) */}
        <div className="card shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider font-ibm-mono">
                4. Evaluation Test Cases
              </h3>
              <p className="text-stone-500 dark:text-stone-400 text-xs mt-0.5">
                Evaluated by the judge runner. Hidden test cases are confidential and never shown to students.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddTestCase}
              className="text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 text-xs font-semibold inline-flex items-center gap-1 font-ibm-mono cursor-pointer"
            >
              <Plus size={14} /> Add Test Case
            </button>
          </div>

          <div className="space-y-4">
            {formData.testCases.map((tc, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-xl border transition-all ${
                  tc.isHidden
                    ? 'bg-[#f6f4ee] dark:bg-[#1c1917] border-[#e0dbce] dark:border-[#292524]'
                    : 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-200 font-ibm-mono">
                      Test Case #{idx + 1}
                    </span>
                    <select
                      aria-label={`Disclosure for test case ${idx + 1}`}
                      value={tc.disclosure || (tc.isHidden === false ? 'public_sample' : 'protected')}
                      onChange={(e) => handleTestCaseChange(idx, 'disclosure', e.target.value)}
                      className="input-field text-xs"
                    >
                      <option value="public_sample">Public sample</option>
                      <option value="debugging">Practice debugging (hidden in assessments)</option>
                      <option value="protected">Protected evaluation</option>
                    </select>
                  </div>

                  {formData.testCases.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTestCase(idx)}
                      className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="form-group">
                    <label className="text-xs text-stone-600 dark:text-stone-400 font-ibm-mono">Standard Input (stdin)</label>
                    <textarea
                      rows={3}
                      placeholder="Input fed into the student program"
                      value={tc.input}
                      onChange={(e) => handleTestCaseChange(idx, 'input', e.target.value)}
                      className="input font-ibm-mono text-xs"
                    />
                  </div>
                  <div className="form-group">
                    <label className="text-xs text-stone-600 dark:text-stone-400 font-ibm-mono">Expected Output (stdout)</label>
                    <textarea
                      rows={3}
                      placeholder="Expected standard output"
                      value={tc.expectedOutput}
                      onChange={(e) => handleTestCaseChange(idx, 'expectedOutput', e.target.value)}
                      className="input font-ibm-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Starter Code Templates */}
        <div className="card shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider font-ibm-mono flex items-center gap-2">
            <Code2 size={16} className="text-amber-700 dark:text-amber-400" />
            5. Starter Code Templates
          </h3>

          <div className="flex items-center gap-2 border-b border-[#e0dbce] dark:border-[#292524] pb-2 font-ibm-mono">
            {['java', 'python', 'cpp'].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setActiveLang(lang)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold uppercase transition-colors cursor-pointer ${
                  activeLang === lang
                    ? 'bg-amber-700 dark:bg-amber-600 text-white'
                    : 'bg-[#edeae1] dark:bg-[#1c1917] text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="form-group">
            <textarea
              rows={8}
              value={formData.starterCode[activeLang] || ''}
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  starterCode: { ...p.starterCode, [activeLang]: e.target.value },
                }))
              }
              className="input font-ibm-mono text-xs leading-relaxed"
            />
          </div>
        </div>

        {/* Execution Limits */}
        <div className="card p-4 flex flex-col sm:flex-row gap-4 items-center justify-between text-xs text-stone-600 dark:text-stone-300 font-ibm-mono">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-amber-700 dark:text-amber-400" />
            <span>Time Limit: <strong className="text-stone-900 dark:text-stone-100">5.0s CPU</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Cpu size={16} className="text-stone-700 dark:text-stone-300" />
            <span>Memory Limit: <strong className="text-stone-900 dark:text-stone-100">256 MB RAM</strong></span>
          </div>
        </div>
          </>
        )}
      </div>

      {/* Floating Bottom Actions */}
      <div className="sticky bottom-4 z-20 bg-white/95 dark:bg-[#141210]/95 backdrop-blur-md border border-[#e0dbce] dark:border-[#292524] rounded-xl p-4 flex items-center justify-between shadow-lg">
        <Link to={basePath} className="btn-secondary text-xs">
          Discard & Back
        </Link>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit('draft')}
            className="btn-secondary text-xs"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit(isEditing ? formData.status : 'published')}
            className="btn-primary text-xs"
          >
            <Save size={14} />
            {isEditing ? 'Save Changes' : 'Publish Question'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuestionFormPage;
