import { useEffect, useRef } from 'react';

export default function ConsoleResizeHandle({ open = true }) {
  const ref = useRef(null);
  const drag = useRef(null);
  const savedHeight = useRef(null);
  const resize = height => {
    const panel = ref.current?.parentElement;
    if (!panel) return;
    const max = Math.max(100, panel.parentElement.clientHeight - 120);
    const next = Math.min(max, Math.max(100, height));
    panel.style.height = `${next}px`;
    savedHeight.current = next;
    ref.current.setAttribute('aria-valuenow', Math.round(next));
    ref.current.setAttribute('aria-valuemax', Math.round(max));
  };
  useEffect(() => {
    const panel = ref.current.parentElement;
    if (!open) panel.style.height = '40px';
    const fit = () => { if (open) resize(savedHeight.current || panel.getBoundingClientRect().height); };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [open]);
  return <div ref={ref} role="separator" aria-label="Resize output panel" aria-orientation="horizontal"
    aria-valuemin={100} tabIndex={open ? 0 : -1} aria-hidden={!open}
    className={`${open ? 'h-2' : 'h-0'} shrink-0 cursor-row-resize touch-none bg-stone-200 dark:bg-stone-800 hover:bg-amber-500 focus:bg-amber-500 outline-none`}
    onPointerDown={event => {
      if (!open || event.button !== 0) return;
      event.preventDefault();
      drag.current = { y: event.clientY, height: ref.current.parentElement.getBoundingClientRect().height };
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event => { if (drag.current) resize(drag.current.height + drag.current.y - event.clientY); }}
    onPointerUp={event => { drag.current = null; if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }}
    onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}
    onKeyDown={event => {
      if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const height = ref.current.parentElement.getBoundingClientRect().height;
      resize(event.key === 'Home' ? 100 : event.key === 'End' ? Infinity : height + (event.key === 'ArrowUp' ? 24 : -24));
    }} />;
}
