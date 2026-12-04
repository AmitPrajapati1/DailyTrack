import { Link, Navigate } from "react-router-dom";
import {
  ArrowRight, CalendarDays, CheckCircle2, Clock3, Dumbbell, History,
  LayoutDashboard, Sparkles, Target, TrendingUp, UserRoundPlus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Welcome() {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-loader"><div className="spinner-border text-success" /></div>;
  if (user) return <Navigate to="/" replace />;
  const steps = [
    [UserRoundPlus, "Create your account", "Sign up and get your own private DailyTrack dashboard."],
    [Target, "Add your activities", "Create tasks for exercise, reading, coding, work, learning, or custom goals."],
    [CalendarDays, "Set your schedule", "Choose a one-time date or a daily, alternate-day, weekly, or weekday routine."],
    [CheckCircle2, "Track your day", "Mark tasks complete, review pending work, and watch daily progress."],
    [Clock3, "Plan upcoming days", "See tomorrow and future scheduled activities in one place."],
    [History, "Review progress", "Use activity history and statistics to understand your consistency."],
  ];
  const features = [
    [LayoutDashboard, "Personal Dashboard", "See today's overview, pending work, and completed activities."],
    [Target, "Activity Management", "Add, edit, delete, and complete your personal tasks."],
    [CalendarDays, "Flexible Scheduling", "Use daily, alternate-day, weekly, weekday, and one-time schedules."],
    [Clock3, "Upcoming Activities", "Prepare for tomorrow and future recurring occurrences."],
    [Dumbbell, "Flexible Measurements", "Track targets in minutes, seconds, pages, kilometres, hours, and more."],
    [TrendingUp, "Progress Tracking", "Review daily completion and progress statistics."],
    [History, "Activity History", "Review previous tasks and exercise records stored in your account."],
  ];
  const faqs = [
    ["What is DailyTrack?", "DailyTrack is a personal daily activity and productivity tracker for planning tasks, routines, and exercise."],
    ["Is DailyTrack free to use?", "The beta is available to try. This page does not make any paid-plan claims."],
    ["Can I create my own activities?", "Yes. You can add custom tasks and categories for your personal goals."],
    ["Can I schedule future activities?", "Yes. Supported tasks and routines can be scheduled for upcoming dates."],
    ["Can I create recurring activities?", "Yes. DailyTrack supports recurring routines, alternate-day schedules, and selected weekdays."],
    ["Can I track exercise measurements?", "Yes. Exercise plans can use supported units such as minutes, seconds, pages, kilometres, and hours."],
    ["Can I use DailyTrack on mobile devices?", "Yes. The interface adapts to phones, tablets, laptops, and desktop screens."],
    ["Can I access my activities from different devices?", "When signed into the same account, your saved data is available through the connected application."],
    ["Is my task data private?", "Task and activity APIs are user-specific. You should only see data for your signed-in account."],
    ["Can I suggest new features?", "Yes. Use the Share Feedback page to send feature requests or report bugs."],
  ];
  return (
    <main className="welcome-page">
      <header className="welcome-nav">
        <Link to="/welcome" className="welcome-brand"><span className="brand-mark"><CheckCircle2 size={21}/></span> DailyTrack</Link>
        <nav aria-label="Primary">
          <Link className="welcome-nav-link" to="/feedback">Share feedback</Link>
          <Link className="btn btn-light" to="/login">Sign in</Link>
          <Link className="btn btn-primary-custom" to="/register">Get started <ArrowRight size={16}/></Link>
        </nav>
      </header>

      <section className="welcome-hero">
        <div className="welcome-hero-copy">
          <span className="beta-badge"><Sparkles size={14}/> DailyTrack Beta – Your Feedback Helps Us Improve!</span>
          <h1>Build Better Habits. <span>Track Every Day. Stay Consistent.</span></h1>
          <p>DailyTrack helps you organize your daily activities, manage tasks, build healthy habits, plan ahead, and track your progress — all in one place.</p>
          <div className="welcome-actions">
            <Link className="btn btn-primary-custom" to="/register">Get Started <ArrowRight size={17}/></Link>
            <Link className="btn btn-light" to="/login">Sign In</Link>
          </div>
          <small className="welcome-trust">Your personal space to organize and track everyday activities.</small>
        </div>
        <div className="dashboard-preview" aria-label="DailyTrack dashboard preview">
          <div className="preview-top"><span><i/><i/><i/></span><strong>Good morning, Alex</strong></div>
          <div className="preview-progress"><div><span>Today's progress</span><strong>75%</strong></div><div className="preview-track"><i/></div></div>
          <div className="preview-tasks">
            {[["Morning exercise","30 minutes","done"],["Read a book","20 pages","done"],["Coding practice","2 hours","pending"]].map(([title, target, status]) =>
              <div key={title}><span className={status === "done" ? "preview-check checked" : "preview-check"}>{status === "done" && "✓"}</span><div><strong>{title}</strong><small>{target}</small></div></div>)}
          </div>
        </div>
      </section>

      <section className="welcome-section" id="about">
        <div className="section-heading"><span className="eyebrow">WHAT IS DAILYTRACK?</span><h2>A personal system for the habits that matter</h2></div>
        <div className="about-grid">
          <p>DailyTrack is a personal daily activity and productivity tracker designed to help you stay organized and consistent.</p>
          <p>Whether you exercise, read, practice coding, learn a skill, meditate, or manage personal work, DailyTrack helps you plan activities and monitor your daily consistency.</p>
        </div>
      </section>

      <section className="welcome-section">
        <div className="section-heading"><span className="eyebrow">HOW IT WORKS</span><h2>Start small. Stay consistent.</h2></div>
        <div className="steps-grid">{steps.map(([Icon, title, text], index) => <article key={title}><span className="step-number">{index + 1}</span><Icon size={22}/><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className="welcome-section">
        <div className="section-heading"><span className="eyebrow">EXPLORE FEATURES</span><h2>Everything for your personal routine</h2></div>
        <div className="welcome-features">{features.map(([Icon, title, text]) => <article key={title}><span className="feature-icon"><Icon size={20}/></span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className="welcome-section example-section">
        <div className="section-heading"><span className="eyebrow">A REAL-LIFE EXAMPLE</span><h2>Your day with DailyTrack</h2></div>
        <div className="routine-table" role="table" aria-label="Example DailyTrack routine">
          <div className="routine-row routine-head" role="row"><strong>Activity</strong><strong>Schedule</strong><strong>Target</strong></div>
          {[["Exercise","Daily","30 minutes"],["Reading","Daily","20 pages"],["Coding Practice","Monday–Friday","2 hours"],["Plank","Alternate days","60 seconds"],["Meditation","Daily","15 minutes"],["Walking","Monday, Wednesday, Friday","3 kilometres"]].map((row) =>
            <div className="routine-row" role="row" key={row[0]}>{row.map((cell) => <span key={cell}>{cell}</span>)}</div>)}
        </div>
        <p className="example-note">These are illustrative examples only. Customize your own activities, schedules, and targets.</p>
      </section>

      <section className="welcome-section faq-section">
        <div className="section-heading"><span className="eyebrow">FREQUENTLY ASKED QUESTIONS</span><h2>Answers before you begin</h2></div>
        <div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="beta-callout">
        <div><span className="eyebrow">DAILYTRACK BETA</span><h2>Try it, explore it, and help shape it.</h2><p>We are continuously improving DailyTrack for a better daily productivity experience.</p></div>
        <Link className="btn btn-primary-custom" to="/feedback">Share Feedback <ArrowRight size={16}/></Link>
      </section>

      <footer className="welcome-footer"><span>© {new Date().getFullYear()} DailyTrack</span><Link to="/feedback">Share feedback</Link></footer>
    </main>
  );
}
