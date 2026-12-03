import { CheckCircle2, CalendarCheck, ChartNoAxesCombined } from "lucide-react";

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="auth-page">
      <div className="auth-brand-panel">
        <div className="brand brand-light">
          <span className="brand-mark">
            <CheckCircle2 size={21} />
          </span>{" "}
          DailyTrack
        </div>
        <div className="auth-pitch">
          <span className="eyebrow">YOUR DAY, YOUR MOMENTUM</span>
          <h1>
            Small steps.
            <br />
            <em>Big progress.</em>
          </h1>
          <p>
            A calmer way to plan your day, build consistency, and see how far
            you've come.
          </p>
          <div className="pitch-points">
            <span>
              <CalendarCheck size={18} /> A fresh checklist every day
            </span>
            <span>
              <ChartNoAxesCombined size={18} /> Progress you can look back on
            </span>
          </div>
        </div>
        <div className="auth-decoration">
          <div />
          <div />
          <div />
        </div>
        <small className="auth-footnote">Make every day count.</small>
      </div>
      <div className="auth-form-panel">
        <div className="auth-form-wrap">
          <div className="mobile-brand brand">
            <span className="brand-mark">
              <CheckCircle2 size={21} />
            </span>{" "}
            DailyTrack
          </div>
          <h2>{title}</h2>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
