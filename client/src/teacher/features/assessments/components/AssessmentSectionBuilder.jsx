import { newSection } from '../utils/sectionUtils';

const newOption = () => ({ id: crypto.randomUUID(), text: '' });

export default function AssessmentSectionBuilder({ sections, activeId, onChange, onSelect }) {
  const active = sections.find((section) => section.id === activeId);
  const update = (patch) => onChange(sections.map((section) => section.id === activeId ? { ...section, ...patch } : section));
  const updateQuestion = (id, patch) => update({ questions: active.questions.map((question) => question.id === id ? { ...question, ...patch } : question) });
  const addSection = (type) => {
    const section = newSection(type, sections.length + 1);
    onChange([...sections, section]); onSelect(section.id);
  };
  const total = sections.reduce((sum, section) => sum + section.questions.reduce((value, question) => value + (Number(question.points) || 0), 0), 0);
  return <div className="card space-y-4">
    <div className="flex justify-between flex-wrap gap-2"><h3 className="font-bold">Assessment sections</h3><span>{total} total marks</span></div>
    <p className="text-sm text-stone-500">Add MCQ or programming sections. Each MCQ starts at 20 marks; edit marks for individual questions. Multiple-answer questions earn marks only when all correct options are selected.</p>
    <div className="flex gap-2 flex-wrap" role="group" aria-label="Assessment sections">
      {sections.map((section, index) => <button type="button" key={section.id} aria-pressed={activeId === section.id} className={activeId === section.id ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} onClick={() => onSelect(section.id)}>{index + 1}. {section.title} · {section.type === 'mcq' ? 'MCQ' : 'Programming'} ({section.questions.length})</button>)}
    </div>
    <div className="flex gap-2">
      <button type="button" className="btn-secondary btn-sm" disabled={sections.length >= 20} onClick={() => addSection('mcq')}>+ MCQ section</button>
      <button type="button" className="btn-secondary btn-sm" disabled={sections.length >= 20} onClick={() => addSection('programming')}>+ Programming section</button>
    </div>
    {active && <>
      <div className="flex gap-3 items-end"><label className="flex-1 min-w-0">Section title<input className="input w-full" maxLength={150} required value={active.title} onChange={(event) => update({ title: event.target.value })} /></label>
        <button type="button" className="btn-secondary btn-sm" disabled={sections.length === 1} onClick={() => {
          if (active.questions.length && !window.confirm('Remove this section and its questions?')) return;
          const remaining = sections.filter((section) => section.id !== activeId);
          onChange(remaining); onSelect(remaining[0].id);
        }}>Remove section</button></div>
      {active.type === 'mcq' && <div className="space-y-2.5">
        {active.questions.map((question, index) => <fieldset key={question.id} className="border border-stone-400/40 rounded-lg p-3 space-y-2">
          <legend className="px-1.5 text-xs font-bold uppercase tracking-wider text-stone-500">Question {index + 1}</legend>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-3 flex-wrap">
              <label className="flex items-center gap-1.5 text-xs text-stone-500">Marks<input type="number" className="input w-20 !py-1 text-xs" required min={1} max={10000} step={1} value={question.points} onChange={(event) => updateQuestion(question.id, { points: event.target.value === '' ? '' : Number(event.target.value) })} /></label>
              <label className="flex items-center gap-1.5 text-xs text-stone-500">Correct answers<select aria-label="Correct answers" className="input !py-1 text-xs" value={question.answerMode} onChange={(event) => updateQuestion(question.id, { answerMode: event.target.value, correctOptionIds: [] })}><option value="single">One correct answer</option><option value="multiple">Multiple correct answers</option></select></label>
            </div>
            <button type="button" className="btn-secondary btn-sm !py-1 !px-2 text-xs" onClick={() => { if (window.confirm('Remove this MCQ?')) update({ questions: active.questions.filter((item) => item.id !== question.id) }); }}>Remove</button>
          </div>
          <textarea aria-label={`Question ${index + 1}`} placeholder="Enter question prompt..." rows={2} className="input w-full !py-1.5 text-sm" required maxLength={10000} value={question.text} onChange={(event) => updateQuestion(question.id, { text: event.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {question.options.map((option, optionIndex) => <div className="flex items-center gap-1.5" key={option.id}>
              <input aria-label={`Option ${optionIndex + 1} is correct for question ${index + 1}`} type={question.answerMode === 'single' ? 'radio' : 'checkbox'} name={`correct-${question.id}`} checked={question.correctOptionIds.includes(option.id)} onChange={() => updateQuestion(question.id, { correctOptionIds: question.answerMode === 'single' ? [option.id] : question.correctOptionIds.includes(option.id) ? question.correctOptionIds.filter((id) => id !== option.id) : [...question.correctOptionIds, option.id] })} />
              <input aria-label={`Option ${optionIndex + 1} text for question ${index + 1}`} placeholder={`Option ${optionIndex + 1}`} className="input flex-1 min-w-0 !py-1 text-xs" required maxLength={2000} value={option.text} onChange={(event) => updateQuestion(question.id, { options: question.options.map((item) => item.id === option.id ? { ...item, text: event.target.value } : item) })} />
              <button type="button" aria-label={`Remove option ${optionIndex + 1}`} className="btn-secondary btn-sm !py-1 !px-2 text-xs" disabled={question.options.length <= 2} onClick={() => updateQuestion(question.id, { options: question.options.filter((item) => item.id !== option.id), correctOptionIds: question.correctOptionIds.filter((id) => id !== option.id) })}>−</button>
            </div>)}
          </div>
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[11px] text-stone-500">Mark the correct {question.answerMode === 'single' ? 'option' : 'options (at least two)'}.</span>
            <button type="button" className="btn-secondary btn-sm !py-1 !px-2.5 text-xs" disabled={question.options.length >= 10} onClick={() => updateQuestion(question.id, { options: [...question.options, newOption()] })}>+ Add option</button>
          </div>
        </fieldset>)}
        <button type="button" className="btn-primary btn-sm" disabled={sections.reduce((sum, section) => sum + section.questions.length, 0) >= 200} onClick={() => update({ questions: [...active.questions, { id: crypto.randomUUID(), text: '', points: 20, answerMode: 'single', options: [newOption(), newOption()], correctOptionIds: [] }] })}>+ Add MCQ question</button>
      </div>}
    </>}
  </div>;
}
