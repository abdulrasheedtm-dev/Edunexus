import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import {
  login,
  clearError,
  selectAuthStatus,
  selectAuthError,
} from "../../store/slices/authSlice";
import { C } from "../../src/components/ui";
import { Button } from "../../src/components/ui/Button";
import { Input } from "../../src/components/ui/Input";
// Demo accounts — shown on the left panel for portfolio/demo purposes
const demoAccounts = [
  { role: "Owner", email: "owner@demo.io", tone: C.brass },
  { role: "Principal", email: "principal@demo.io", tone: C.ink },
  { role: "Admin", email: "admin@demo.io", tone: C.oxblood },
  { role: "HOD", email: "hod@demo.io", tone: C.amber },
  { role: "Teacher", email: "teacher@demo.io", tone: C.green },
  { role: "Accountant", email: "accountant@demo.io", tone: C.inkSoft },
];
function CopyField({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className="f-mono text-xs text-left"
      style={{
        color: copied ? C.green : C.inkSoft,
        background: "none",
        border: "none",
        cursor: "pointer",
      }}
    >
      {copied ? "copied ✓" : text}
    </button>
  );
}
function getErrorMessage(errorType) {
  const map = {
    InvalidAuthentication: "Invalid email or password.",
    ResourceUnavailable: "Institute not found. Check your institute code.",
    ServiceUnavailable: "Service is currently unavailable. Try again shortly.",
    default: "Something went wrong. Please try again.",
  };
  return map[errorType] || map.default;
}
export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const authStatus = useSelector(selectAuthStatus);
  const authError = useSelector(selectAuthError);
  const isLoading = authStatus === "loading";
  const [step, setStep] = useState(1);
  const [instituteCode, setInstituteCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const from = location.state?.from?.pathname || "/dashboard";
  function validateStep1() {
    if (!instituteCode.trim()) {
      setFieldErrors({ instituteCode: "Institute code is required" });
      return false;
    }
    setFieldErrors({});
    return true;
  }
  function validateStep2() {
    const errors = {};
    if (!email.trim()) errors.email = "Email is required";
    if (!password.trim()) errors.password = "Password is required";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }
  function handleStep1() {
    if (!validateStep1()) return;
    dispatch(clearError());
    setStep(2);
  }
  async function handleLogin() {
    if (!validateStep2()) return;
    dispatch(clearError());
    const result = await dispatch(login({ email, password, instituteCode }));
    if (login.fulfilled.match(result)) {
      navigate(from, { replace: true });
    }
  }
  const successMessage = location.state?.message || null;
  return (
    <div
      className="f-sans w-full min-h-screen flex flex-col md:flex-row"
      style={{ background: C.paper, color: C.ink }}
    >
      <div
        className="w-full md:w-[44%] flex flex-col justify-between p-8 md:p-12"
        style={{ background: C.ink, color: C.paper }}
      >
        <div>
          <div className="flex items-center gap-3 mb-10">
            <div
              className="w-9 h-9 flex items-center justify-center f-serif text-lg"
              style={{ border: `1.5px solid ${C.brass}`, color: C.brass }}
            >
              E
            </div>
            <div className="f-serif text-base">EduNexus</div>
          </div>
          <h1 className="f-serif text-2xl md:text-3xl leading-snug mb-3">
            Sign in to your
            <br />
            institute record
          </h1>
          <p
            className="f-sans text-sm mb-10"
            style={{ opacity: 0.65, maxWidth: 300, lineHeight: 1.6 }}
          >
            One entry point for all roles — access is scoped to what your role
            permits.
          </p>
          <div style={{ borderTop: `1px solid ${C.inkSoft}`, paddingTop: 16 }}>
            <div className="f-sans text-xs mb-3" style={{ opacity: 0.6 }}>
              Just looking around? Try any role — password is{" "}
              <span className="f-mono">demo1234</span>
            </div>
            <div style={{ border: `1px solid ${C.inkSoft}` }}>
              {demoAccounts.map((d, i) => (
                <div
                  key={d.role}
                  className="grid items-center px-3 py-2.5"
                  style={{
                    gridTemplateColumns: "100px 1fr",
                    borderBottom:
                      i < demoAccounts.length - 1
                        ? `1px solid ${C.inkSoft}`
                        : "none",
                    borderLeft: `3px solid ${d.tone}`,
                  }}
                >
                  <span className="f-sans text-xs">{d.role}</span>
                  <CopyField text={d.email} />
                </div>
              ))}
            </div>
            <div className="f-sans text-xs mt-2" style={{ opacity: 0.4 }}>
              Institute code for demo: <span className="f-mono">demo</span>
            </div>
          </div>
        </div>
        <div
          className="flex items-center gap-2 mt-10 f-mono text-xs"
          style={{ opacity: 0.5 }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: C.green }}
          />
          All systems operational
        </div>
      </div>
      <div className="w-full md:w-[56%] flex items-center justify-center p-8 md:p-16">
        <div className="w-full" style={{ maxWidth: 360 }}>
          <div className="f-sans text-xs mb-1" style={{ color: C.inkSoft }}>
            Step {step} of 2
          </div>
          <h2 className="f-serif text-2xl mb-8" style={{ color: C.ink }}>
            {step === 1 ? "Locate your institute" : "Enter your credentials"}
          </h2>
          {successMessage && (
            <div
              className="f-sans text-xs px-3 py-2.5 mb-5"
              style={{
                background: "#EAF3EE",
                color: C.green,
                borderLeft: `3px solid ${C.green}`,
              }}
            >
              {successMessage}
            </div>
          )}
          {authError && (
            <div
              className="f-sans text-xs px-3 py-2.5 mb-5"
              style={{
                background: "#F5EAEA",
                color: C.oxblood,
                borderLeft: `3px solid ${C.oxblood}`,
              }}
            >
              {getErrorMessage(authError)}
            </div>
          )}
          {step === 1 && (
            <div className="flex flex-col gap-6">
              <Input
                label="Institute code or subdomain"
                placeholder="e.g. ashcroft or demo"
                value={instituteCode}
                onChange={(e) => setInstituteCode(e.target.value)}
                error={fieldErrors.instituteCode}
                hint="Found on your admission letter or staff ID card"
              />
              <Button variant="primary" size="lg" onClick={handleStep1}>
                Continue
              </Button>
              <div
                className="f-sans text-xs text-center"
                style={{ color: C.inkSoft }}
              >
                Don't know your institute code?{" "}
                <span style={{ color: C.brass, cursor: "pointer" }}>
                  Look it up
                </span>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="flex flex-col gap-6">
              <div
                className="flex items-center justify-between px-3 py-2 f-sans text-xs"
                style={{
                  background: C.paperDeep,
                  border: `1px solid ${C.line}`,
                }}
              >
                <span className="f-mono">{instituteCode}.edunexus.app</span>
                <span
                  onClick={() => {
                    setStep(1);
                    dispatch(clearError());
                  }}
                  style={{ color: C.brass, cursor: "pointer" }}
                >
                  Change
                </span>
              </div>
              <Input
                label="Email or staff ID"
                placeholder="you@institute.edu"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={fieldErrors.email}
              />
              <Input
                label="Password"
                placeholder="••••••••••"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors.password}
              />
              <div className="flex items-center justify-between f-sans text-xs">
                <label
                  className="flex items-center gap-2"
                  style={{ color: C.inkSoft, cursor: "pointer" }}
                >
                  <input type="checkbox" />
                  Keep me signed in
                </label>
                <span style={{ color: C.brass, cursor: "pointer" }}>
                  Forgot password?
                </span>
              </div>
              <Button
                variant="primary"
                size="lg"
                onClick={handleLogin}
                disabled={isLoading}
              >
                {isLoading ? "Signing in…" : "Sign in"}
              </Button>
              <div
                className="f-sans text-xs text-center"
                style={{ color: C.inkSoft, opacity: 0.6 }}
              >
                Sign-in attempts are rate-limited to protect your institute's
                records.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
