import { useState, useRef, useEffect } from "react";
import styles from "./DatePicker.module.css";
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Mo","Tu","We","Th","Fr","Sa","Su"];
export default function DatePicker({ value, onChange, placeholder = "Pick a date" }) {
  const [open, setOpen] = useState(false);
  const today = new Date();
  const parsed = value ? new Date(value + "T00:00:00") : null;
  const [view, setView] = useState({ month: (parsed || today).getMonth(), year: (parsed || today).getFullYear() });
  const ref = useRef(null);
  useEffect(() => {
    function handleClick(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);
  const getDaysInMonth = (m, y) => new Date(y, m + 1, 0).getDate();
  const getFirstDay = (m, y) => { let d = new Date(y, m, 1).getDay(); return d === 0 ? 6 : d - 1; };
  const handleSelect = (day) => { const m = String(view.month+1).padStart(2,"0"); const d = String(day).padStart(2,"0"); onChange(`${view.year}-${m}-${d}`); setOpen(false); };
  const prevMonth = () => setView(v => v.month === 0 ? { month: 11, year: v.year-1 } : { month: v.month-1, year: v.year });
  const nextMonth = () => setView(v => v.month === 11 ? { month: 0, year: v.year+1 } : { month: v.month+1, year: v.year });
  const daysInMonth = getDaysInMonth(view.month, view.year);
  const firstDay = getFirstDay(view.month, view.year);
  const displayValue = parsed ? parsed.toLocaleDateString("en-NO", { day: "numeric", month: "short", year: "numeric" }) : "";
  const isSelected = (day) => parsed && parsed.getDate()===day && parsed.getMonth()===view.month && parsed.getFullYear()===view.year;
  const isToday = (day) => today.getDate()===day && today.getMonth()===view.month && today.getFullYear()===view.year;
  return (
    <div className={styles.wrapper} ref={ref}>
      <button type="button" className={`${styles.trigger} ${open ? styles.triggerOpen : ""}`} onClick={() => setOpen(o => !o)}>
        <span className={styles.calIcon}>📅</span>
        <span className={displayValue ? styles.triggerValue : styles.triggerPlaceholder}>{displayValue || placeholder}</span>
        {value && <span className={styles.clearBtn} onClick={e => { e.stopPropagation(); onChange(""); }}>✕</span>}
      </button>
      {open && (
        <div className={styles.calendar}>
          <div className={styles.calHeader}>
            <button type="button" className={styles.navBtn} onClick={prevMonth}>‹</button>
            <span className={styles.monthYear}>{MONTHS[view.month]} {view.year}</span>
            <button type="button" className={styles.navBtn} onClick={nextMonth}>›</button>
          </div>
          <div className={styles.dayNames}>{DAYS.map(d => <span key={d}>{d}</span>)}</div>
          <div className={styles.grid}>
            {Array.from({ length: firstDay }).map((_, i) => <span key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => { const day = i+1; return <button key={day} type="button" className={`${styles.day} ${isSelected(day)?styles.selected:""} ${isToday(day)?styles.today:""}`} onClick={() => handleSelect(day)}>{day}</button>; })}
          </div>
          <div className={styles.calFooter}>
            <button type="button" className={styles.todayBtn} onClick={() => { setView({ month: today.getMonth(), year: today.getFullYear() }); const m=String(today.getMonth()+1).padStart(2,"0"); const d=String(today.getDate()).padStart(2,"0"); onChange(`${today.getFullYear()}-${m}-${d}`); setOpen(false); }}>Today</button>
          </div>
        </div>
      )}
    </div>
  );
}
