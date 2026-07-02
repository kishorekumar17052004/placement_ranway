import { useState, useEffect, useCallback } from "react";
import {
  Flame, Github, Rocket, Target, CheckCircle2, Circle, ChevronDown,
  ChevronRight, Briefcase, GraduationCap, Code2, Layers, Plus, Minus,
  Sparkles, CalendarCheck
} from "lucide-react";

// ---------- static plan data ----------

const TODAY_TEMPLATE = [
  { id: "d1", time: "6:00–7:00 AM", label: "English Speaking" },
  { id: "d2", time: "7:00–8:30 AM", label: "Aptitude" },
  { id: "d3", time: "10:00–11:00 AM", label: "React / Node Learning" },
  { id: "d4", time: "11:00–12:00 PM", label: "Project Development" },
  { id: "d5", time: "1:00–2:00 PM", label: "JavaScript Interview Questions" },
  { id: "d6", time: "3:00–6:00 PM", label: "Classes" },
  { id: "d7", time: "6:30–7:30 PM", label: "DSA" },
  { id: "d8", time: "7:30–8:30 PM", label: "MERN Project" },
  { id: "d9", time: "8:30–9:00 PM", label: "GitHub + Resume + LinkedIn" },
  { id: "d10", time: "9:00–9:30 PM", label: "Company Applications" },
];

const JULY_WEEKS = [
  {
    id: "w1", range: "Jul 1–7", title: "Foundation", items: [
      { id: "w1-1", label: "JavaScript Revision" },
      { id: "w1-2", label: "React Revision" },
      { id: "w1-3", label: "20 DSA Questions" },
      { id: "w1-4", label: "SQL Basics" },
      { id: "w1-5", label: "Resume Update" },
      { id: "w1-6", label: "GitHub Daily" },
    ]
  },
  {
    id: "w2", range: "Jul 8–14", title: "Backend", items: [
      { id: "w2-1", label: "Node.js" },
      { id: "w2-2", label: "Express" },
      { id: "w2-3", label: "REST API" },
      { id: "w2-4", label: "JWT Authentication" },
      { id: "w2-5", label: "CRUD" },
    ]
  },
  {
    id: "w3", range: "Jul 15–21", title: "Project 1", items: [
      { id: "w3-1", label: "Build Project 1 — Student or Employee Management" },
    ]
  },
  {
    id: "w4", range: "Jul 22–31", title: "Project 2 + Applications", items: [
      { id: "w4-1", label: "Build Project 2 — E-Commerce or Expense Tracker" },
      { id: "w4-2", label: "Start applying to internships and fresher jobs" },
    ]
  },
];

const AUGUST_BUILD = [{ id: "aug-major", label: "Build one major MERN project — DecisionVerse" }];
const AUGUST_LEARN = [
  { id: "aug-l1", label: "Authentication" },
  { id: "aug-l2", label: "Authorization" },
  { id: "aug-l3", label: "File Upload" },
  { id: "aug-l4", label: "Pagination" },
  { id: "aug-l5", label: "Search" },
  { id: "aug-l6", label: "Filter" },
  { id: "aug-l7", label: "Deployment" },
];
const AUGUST_WEEKEND = [
  { id: "aug-w1", label: "1 Mock Interview" },
  { id: "aug-w2", label: "1 HR Interview" },
];
const PRACTICE_TARGETS = [
  { key: "dsa", label: "DSA Questions", target: 100 },
  { key: "sql", label: "SQL Questions", target: 50 },
  { key: "jsq", label: "JS Interview Questions", target: 100 },
  { key: "reactq", label: "React Interview Questions", target: 50 },
];

const SEPT_DAILY = [
  "Apply to 10–15 companies",
  "Solve 3 DSA problems",
  "Revise JavaScript",
  "Revise React",
  "Revise Node",
  "Revise SQL",
];
const SEPT_WEEKLY = [
  { id: "sept-w1", label: "2 Mock Interviews" },
  { id: "sept-w2", label: "1 HR Round Practice" },
];

const SKILLS = [
  "HTML/CSS", "JavaScript (Advanced)", "React", "Node.js", "Express.js",
  "MongoDB", "Git & GitHub", "SQL", "REST APIs", "JWT Authentication", "Deployment",
];
const PORTFOLIO = [
  "3 Mini Projects", "1 Major MERN Project (DecisionVerse)", "GitHub with clean commits",
  "ATS Resume", "LinkedIn optimized", "Portfolio Website",
];
const APP_CATEGORIES = [
  { key: "product", label: "Product Companies", target: 50 },
  { key: "startup", label: "Startups", target: 100 },
  { key: "service", label: "Service Companies", target: 50 },
];

// ---------- date helpers ----------
// Change START if you're starting the plan on a different date.
const START = new Date(2026, 6, 1); // July 1, 2026
const END = new Date(2026, 8, 30);  // Sept 30, 2026
const TOTAL_DAYS = Math.round((END - START) / 86400000) + 1; // 92

function dateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function dayIndex(d) {
  const diff = Math.round((d - START) / 86400000) + 1;
  return Math.min(Math.max(diff, 1), TOTAL_DAYS);
}
function phaseOf(d) {
  const m = d.getMonth();
  if (m === 6) return "July";
  if (m === 7) return "August";
  return "September";
}
function currentJulyWeek(d) {
  const day = d.getDate();
  if (day <= 7) return 0;
  if (day <= 14) return 1;
  if (day <= 21) return 2;
  return 3;
}
function fmtLongDate(d) {
  return d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}

// ---------- storage helpers (localStorage, synchronous) ----------

const STORAGE_PREFIX = "runway:";

function storeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}
function storeSet(key, value) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    // storage unavailable, fail silently
  }
}

// ---------- small UI atoms ----------

function CheckRow({ checked, onToggle, children, sub }) {
  return (
    <button
      onClick={onToggle}
      className={`w-full flex items-start gap-3 text-left px-3 py-2.5 rounded-lg transition-colors ${
        checked ? "bg-[#1B2B27]" : "hover:bg-[#1B2029]"
      }`}
    >
      {checked ? (
        <CheckCircle2 className="shrink-0 mt-0.5" size={18} color="#3FA796" />
      ) : (
        <Circle className="shrink-0 mt-0.5" size={18} color="#4A5266" />
      )}
      <span className="flex-1">
        <span className={`block text-[14px] ${checked ? "text-[#7FBFB2] line-through decoration-[#3FA796]/60" : "text-[#EDEFF3]"}`}>
          {children}
        </span>
        {sub && <span className="block text-[11px] text-[#6C7488] mt-0.5">{sub}</span>}
      </span>
    </button>
  );
}

function SectionCard({ icon, title, meta, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-[#262C3A] bg-[#161A22] overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2.5 px-4 py-3 text-left"
      >
        {icon}
        <span className="flex-1 font-['Sora'] text-[14px] font-semibold text-[#EDEFF3]">{title}</span>
        {meta && <span className="text-[11px] font-mono text-[#6C7488] mr-1">{meta}</span>}
        {open ? <ChevronDown size={16} color="#6C7488" /> : <ChevronRight size={16} color="#6C7488" />}
      </button>
      {open && <div className="px-2 pb-3">{children}</div>}
    </div>
  );
}

function ProgressBar({ value, colorClass = "bg-[#E8A33D]" }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-[#20242F] overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-500 ${colorClass}`} style={{ width: `${Math.min(value, 100)}%` }} />
    </div>
  );
}

function Counter({ label, value, target, onChange }) {
  const pct = target ? Math.min(100, Math.round((value / target) * 100)) : 0;
  return (
    <div className="rounded-lg border border-[#262C3A] bg-[#12151C] p-3">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[13px] text-[#C7CCD9]">{label}</span>
        <span className="text-[12px] font-mono text-[#8A93A6]">{value}/{target}</span>
      </div>
      <ProgressBar value={pct} colorClass={pct >= 100 ? "bg-[#3FA796]" : "bg-[#E8A33D]"} />
      <div className="flex gap-1.5 mt-2">
        <button onClick={() => onChange(Math.max(0, value - 1))} className="flex-1 h-6 rounded-md border border-[#2A3040] flex items-center justify-center text-[#8A93A6] hover:bg-[#1B2029]">
          <Minus size={13} />
        </button>
        <button onClick={() => onChange(value + 1)} className="flex-1 h-6 rounded-md border border-[#2A3040] flex items-center justify-center text-[#8A93A6] hover:bg-[#1B2029]">
          <Plus size={13} />
        </button>
        <button onClick={() => onChange(value + 5)} className="px-2 h-6 rounded-md border border-[#2A3040] flex items-center justify-center text-[10px] font-mono text-[#8A93A6] hover:bg-[#1B2029]">
          +5
        </button>
      </div>
    </div>
  );
}

// ---------- runway (signature visual) ----------

function Runway({ today }) {
  const idx = dayIndex(today);
  const pct = ((idx - 1) / (TOTAL_DAYS - 1)) * 100;
  const stations = [
    { label: "July", sub: "Foundation", at: 0 },
    { label: "Aug", sub: "Interview ready", at: (31 / (TOTAL_DAYS - 1)) * 100 },
    { label: "Sept", sub: "Placement", at: (62 / (TOTAL_DAYS - 1)) * 100 },
  ];
  return (
    <div className="px-5 pt-4 pb-5">
      <div className="relative h-1.5 rounded-full bg-[#20242F] mx-2">
        <div className="absolute top-0 left-0 h-full rounded-full bg-[#E8A33D]" style={{ width: `${pct}%` }} />
        {stations.map((s, i) => (
          <div key={i} className="absolute top-1/2 -translate-y-1/2" style={{ left: `${s.at}%` }}>
            <div className={`w-2.5 h-2.5 rounded-full border-2 ${pct >= s.at ? "bg-[#E8A33D] border-[#E8A33D]" : "bg-[#0F1218] border-[#3A4152]"}`} style={{ marginLeft: i === 0 ? 0 : -5 }} />
          </div>
        ))}
        <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `${pct}%`, marginLeft: -6 }}>
          <div className="w-3 h-3 rounded-full bg-[#EDEFF3] shadow-[0_0_0_3px_rgba(232,163,61,0.25)]" />
        </div>
      </div>
      <div className="flex justify-between mt-2.5 mx-1">
        {stations.map((s, i) => (
          <div key={i} className={i === 0 ? "text-left" : i === 1 ? "text-center" : "text-right"}>
            <div className="text-[12px] font-['Sora'] font-semibold text-[#EDEFF3]">{s.label}</div>
            <div className="text-[10px] text-[#6C7488]">{s.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- main app ----------

export default function App() {
  const [now] = useState(() => new Date());
  const today = now;
  const tKey = dateKey(today);
  const phase = phaseOf(today);
  const idx = dayIndex(today);

  const [dailyDone, setDailyDone] = useState(() => storeGet(`daily:${tKey}`, {}));
  const [weeklyDone, setWeeklyDone] = useState(() => storeGet("weekly-tasks", {}));
  const [augustLearnDone, setAugustLearnDone] = useState(() => storeGet("august-learn", {}));
  const [augustBuildDone, setAugustBuildDone] = useState(() => storeGet("august-build", {}));
  const [augustWeekendDone, setAugustWeekendDone] = useState(() => storeGet("august-weekend", {}));
  const [septWeeklyDone, setSeptWeeklyDone] = useState(() => storeGet("sept-weekly", {}));
  const [skillsDone, setSkillsDone] = useState(() => storeGet("skills-checklist", {}));
  const [portfolioDone, setPortfolioDone] = useState(() => storeGet("portfolio-checklist", {}));
  const [practice, setPractice] = useState(() => storeGet("practice-counters", { dsa: 0, sql: 0, jsq: 0, reactq: 0 }));
  const [apps, setApps] = useState(() => storeGet("app-applications", { product: 0, startup: 0, service: 0 }));
  const [streak, setStreak] = useState(() => storeGet("streak-data", { count: 0, lastDate: null }));
  const [tab, setTab] = useState("today");

  const updateStreakAfterDaily = useCallback((nextDaily) => {
    const doneCount = Object.values(nextDaily).filter(Boolean).length;
    const pct = doneCount / TODAY_TEMPLATE.length;
    let { count, lastDate } = streak;
    if (pct >= 0.7) {
      if (lastDate !== tKey) {
        const y = new Date(today); y.setDate(y.getDate() - 1);
        const yKey = dateKey(y);
        count = lastDate === yKey ? count + 1 : 1;
        lastDate = tKey;
      }
    } else if (lastDate === tKey) {
      count = Math.max(0, count - 1);
      lastDate = null;
    }
    const next = { count, lastDate };
    setStreak(next);
    storeSet("streak-data", next);
  }, [streak, tKey, today]);

  const toggleDaily = (id) => {
    const next = { ...dailyDone, [id]: !dailyDone[id] };
    setDailyDone(next);
    storeSet(`daily:${tKey}`, next);
    updateStreakAfterDaily(next);
  };
  const toggle = (setter, state, storeKey, id) => {
    const next = { ...state, [id]: !state[id] };
    setter(next);
    storeSet(storeKey, next);
  };
  const setCounter = (key, val) => {
    const next = { ...practice, [key]: Math.max(0, val) };
    setPractice(next);
    storeSet("practice-counters", next);
  };
  const setAppCount = (key, val) => {
    const next = { ...apps, [key]: Math.max(0, val) };
    setApps(next);
    storeSet("app-applications", next);
  };

  const dailyDoneCount = Object.values(dailyDone).filter(Boolean).length;
  const dailyPct = Math.round((dailyDoneCount / TODAY_TEMPLATE.length) * 100);
  const totalApps = apps.product + apps.startup + apps.service;

  return (
    <div className="min-h-screen bg-[#0B0D12] flex justify-center py-8 px-4">
      <div className="w-full max-w-[640px] bg-[#0F1218] rounded-2xl border border-[#20242F] overflow-hidden self-start">
        {/* header */}
        <div className="px-5 pt-5 pb-1 flex items-start justify-between">
          <div>
            <div className="text-[11px] tracking-wide text-[#6C7488] font-mono uppercase mb-0.5">Placement runway</div>
            <div className="font-['Sora'] text-[19px] font-bold text-[#EDEFF3]">{fmtLongDate(today)}</div>
            <div className="text-[12px] text-[#8A93A6] mt-0.5">{phase} phase · Day <span className="font-mono text-[#C7CCD9]">{idx}</span> of {TOTAL_DAYS}</div>
          </div>
          <div className="flex items-center gap-1.5 bg-[#1B1610] border border-[#3A2E17] rounded-full px-3 py-1.5">
            <Flame size={15} color="#E8A33D" fill={streak.count > 0 ? "#E8A33D" : "none"} />
            <span className="font-mono text-[13px] font-semibold text-[#E8A33D]">{streak.count}</span>
            <span className="text-[10px] text-[#B98B4A] uppercase tracking-wide">day streak</span>
          </div>
        </div>

        <Runway today={today} />

        {/* tabs */}
        <div className="flex gap-1 px-4 border-b border-[#20242F] overflow-x-auto">
          {[
            { id: "today", label: "Today", icon: <CalendarCheck size={14} /> },
            { id: "roadmap", label: "Roadmap", icon: <Layers size={14} /> },
            { id: "skills", label: "Skills & Portfolio", icon: <GraduationCap size={14} /> },
            { id: "apps", label: "Applications", icon: <Briefcase size={14} /> },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-2.5 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap ${
                tab === t.id ? "border-[#E8A33D] text-[#EDEFF3]" : "border-transparent text-[#6C7488] hover:text-[#8A93A6]"
              }`}
            >
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        <div className="p-4 space-y-3 max-h-[65vh] overflow-y-auto">
          {tab === "today" && (
            <>
              <div className="flex items-center justify-between px-1 mb-1">
                <span className="text-[12px] text-[#8A93A6]">{dailyDoneCount} of {TODAY_TEMPLATE.length} blocks done</span>
                <span className={`text-[12px] font-mono ${dailyPct >= 70 ? "text-[#3FA796]" : "text-[#8A93A6]"}`}>{dailyPct}%</span>
              </div>
              <ProgressBar value={dailyPct} colorClass={dailyPct >= 70 ? "bg-[#3FA796]" : "bg-[#E8A33D]"} />
              <div className="rounded-xl border border-[#262C3A] bg-[#161A22] mt-3 overflow-hidden">
                {TODAY_TEMPLATE.map(item => (
                  <CheckRow key={item.id} checked={!!dailyDone[item.id]} onToggle={() => toggleDaily(item.id)} sub={item.time}>
                    {item.label}
                  </CheckRow>
                ))}
              </div>
              <p className="text-[11px] text-[#6C7488] px-1 pt-1">70%+ of today's blocks keeps your streak alive.</p>
            </>
          )}

          {tab === "roadmap" && (
            <>
              <div className="text-[11px] font-mono uppercase tracking-wide text-[#6C7488] px-1 mb-1">July — foundation + projects</div>
              {JULY_WEEKS.map((w, i) => (
                <SectionCard
                  key={w.id}
                  icon={<Code2 size={16} color="#E8A33D" />}
                  title={`Week ${i + 1} · ${w.title}`}
                  meta={w.range}
                  defaultOpen={currentJulyWeek(today) === i && phase === "July"}
                >
                  {w.items.map(it => (
                    <CheckRow key={it.id} checked={!!weeklyDone[it.id]} onToggle={() => toggle(setWeeklyDone, weeklyDone, "weekly-tasks", it.id)}>
                      {it.label}
                    </CheckRow>
                  ))}
                </SectionCard>
              ))}

              <div className="text-[11px] font-mono uppercase tracking-wide text-[#6C7488] px-1 pt-2 mb-1">August — become interview ready</div>
              <SectionCard icon={<Rocket size={16} color="#7C83FD" />} title="Major project" defaultOpen={phase === "August"}>
                {AUGUST_BUILD.map(it => (
                  <CheckRow key={it.id} checked={!!augustBuildDone[it.id]} onToggle={() => toggle(setAugustBuildDone, augustBuildDone, "august-build", it.id)}>
                    {it.label}
                  </CheckRow>
                ))}
              </SectionCard>
              <SectionCard icon={<Layers size={16} color="#7C83FD" />} title="Also learn" defaultOpen={phase === "August"}>
                {AUGUST_LEARN.map(it => (
                  <CheckRow key={it.id} checked={!!augustLearnDone[it.id]} onToggle={() => toggle(setAugustLearnDone, augustLearnDone, "august-learn", it.id)}>
                    {it.label}
                  </CheckRow>
                ))}
              </SectionCard>
              <SectionCard icon={<Target size={16} color="#7C83FD" />} title="Practice targets" defaultOpen={phase === "August"}>
                <div className="grid grid-cols-2 gap-2 px-1 pt-1">
                  {PRACTICE_TARGETS.map(p => (
                    <Counter key={p.key} label={p.label} value={practice[p.key]} target={p.target} onChange={(v) => setCounter(p.key, v)} />
                  ))}
                </div>
              </SectionCard>
              <SectionCard icon={<Sparkles size={16} color="#7C83FD" />} title="Every weekend" defaultOpen={phase === "August"}>
                {AUGUST_WEEKEND.map(it => (
                  <CheckRow key={it.id} checked={!!augustWeekendDone[it.id]} onToggle={() => toggle(setAugustWeekendDone, augustWeekendDone, "august-weekend", it.id)}>
                    {it.label}
                  </CheckRow>
                ))}
              </SectionCard>

              <div className="text-[11px] font-mono uppercase tracking-wide text-[#6C7488] px-1 pt-2 mb-1">September — placement month</div>
              <SectionCard icon={<Briefcase size={16} color="#E8604C" />} title="Every day" defaultOpen={phase === "September"}>
                <div className="px-3 py-2 space-y-1.5">
                  {SEPT_DAILY.map((s, i) => (
                    <div key={i} className="flex items-center gap-2 text-[13px] text-[#C7CCD9]">
                      <div className="w-1 h-1 rounded-full bg-[#E8604C]" />{s}
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-[#6C7488] px-3 pt-1">Tracked via your Today checklist and the practice counters above.</p>
              </SectionCard>
              <SectionCard icon={<Target size={16} color="#E8604C" />} title="Every week" defaultOpen={phase === "September"}>
                {SEPT_WEEKLY.map(it => (
                  <CheckRow key={it.id} checked={!!septWeeklyDone[it.id]} onToggle={() => toggle(setSeptWeeklyDone, septWeeklyDone, "sept-weekly", it.id)}>
                    {it.label}
                  </CheckRow>
                ))}
              </SectionCard>
            </>
          )}

          {tab === "skills" && (
            <>
              <SectionCard icon={<Code2 size={16} color="#3FA796" />} title="Skills to finish" meta={`${Object.values(skillsDone).filter(Boolean).length}/${SKILLS.length}`}>
                {SKILLS.map((s, i) => (
                  <CheckRow key={i} checked={!!skillsDone[s]} onToggle={() => toggle(setSkillsDone, skillsDone, "skills-checklist", s)}>
                    {s}
                  </CheckRow>
                ))}
              </SectionCard>
              <SectionCard icon={<Github size={16} color="#3FA796" />} title="Portfolio checklist" meta={`${Object.values(portfolioDone).filter(Boolean).length}/${PORTFOLIO.length}`}>
                {PORTFOLIO.map((s, i) => (
                  <CheckRow key={i} checked={!!portfolioDone[s]} onToggle={() => toggle(setPortfolioDone, portfolioDone, "portfolio-checklist", s)}>
                    {s}
                  </CheckRow>
                ))}
              </SectionCard>
            </>
          )}

          {tab === "apps" && (
            <>
              <div className="rounded-xl border border-[#262C3A] bg-[#161A22] p-4">
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="text-[13px] text-[#8A93A6]">Total applications</span>
                  <span className="font-mono text-[20px] font-semibold text-[#EDEFF3]">{totalApps}<span className="text-[13px] text-[#6C7488]"> / 200</span></span>
                </div>
                <ProgressBar value={(totalApps / 200) * 100} colorClass={totalApps >= 200 ? "bg-[#3FA796]" : "bg-[#E8A33D]"} />
                <p className="text-[11px] text-[#6C7488] mt-2">Target: 200+ applications before September 30.</p>
              </div>
              <div className="grid grid-cols-1 gap-2 mt-3">
                {APP_CATEGORIES.map(c => (
                  <Counter key={c.key} label={c.label} value={apps[c.key]} target={c.target} onChange={(v) => setAppCount(c.key, v)} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
