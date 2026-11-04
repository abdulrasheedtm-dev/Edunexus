import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import {
  login,
  clearError,
  setInstituteCode as saveInstituteCode,
  selectAuthStatus,
  selectAuthError,
  selectMustChangePwd,
  selectInstituteCode,
} from "../../store/slices/authSlice";
import { C } from "../../src/components/ui/token";
import { Button } from "../../src/components/ui/Button";
import { Input } from "../../src/components/ui/Input";

const ERROR_MESSAGES = {
  Unauthorized: "Invalid institute code, email or password.",
  BadRequest: "Check the institute code, email and password format.",
  RateLimited: "Too many attempts. Please wait before trying again.",
  ServiceUnavailable:
    "Service temporarily unavailable. Please try again later.",
  timeout: "The request timed out. Please try again.",
  default: "Something went wrong. Please try again.",
};

const INST_CODE_RE = /^[A-Z]{3,4}-\d{4}$/;

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const authStatus = useSelector(selectAuthStatus);
  const authError = useSelector(selectAuthError);
  const mustChangePassword = useSelector(selectMustChangePwd);
  const savedCode = useSelector(selectInstituteCode);
  const isLoading = authStatus === "loading";

  const [step, setStep] = useState(1);
  const [instituteCode, setInstituteCode] = useState(savedCode || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const successMessage = location.state?.message || null;
  const from = location.state?.from?.pathname || "/dashboard";

  useEffect(() => {
    if (mustChangePassword) navigate("/change-password", { replace: true });
  }, [mustChangePassword, navigate]);

  function validateStep1() {
    if (!instituteCode.trim()) {
      setFieldErrors({ instituteCode: "Institute code is required" });
      return false;
    }
    if (!INST_CODE_RE.test(instituteCode.trim())) {
      setFieldErrors({
        instituteCode: "Format: ABC-1234 (3–4 letters, hyphen, 4 digits)",
      });
      return false;
    }
    setFieldErrors({});
    return true;
  }

  function handleStep1() {
    if (!validateStep1()) return;
    dispatch(saveInstituteCode(instituteCode.trim()));
    dispatch(clearError());
    setStep(2);
  }

  async function handleLogin() {
    const errors = {};
    if (!email.trim()) errors.email = "Email is required";
    if (!password.trim()) errors.password = "Password is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    dispatch(clearError());
    const result = await dispatch(
      login({
        instituteCode: instituteCode.trim(),
        email: email.trim(),
        password,
      }),
    );
    if (
      login.fulfilled.match(result) &&
      !result.payload.passwordChangeRequired
    ) {
      navigate(from, { replace: true });
    }
  }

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
            className="f-sans text-sm"
            style={{ opacity: 0.65, maxWidth: 300, lineHeight: 1.6 }}
          >
            One entry point for all roles. Access is scoped to what your role
            permits.
          </p>
        </div>
        <div
          className="f-sans text-xs mt-10"
          style={{ opacity: 0.5, maxWidth: 300, lineHeight: 1.6 }}
        >
          Your institute code identifies your institution. Contact your
          institute owner if you do not have it.
        </div>
      </div>
      <div className="w-full md:w-[56%] flex items-center justify-center p-8 md:p-16">
        <div className="w-full" style={{ maxWidth: 360 }}>
          <div className="f-sans text-xs mb-1" style={{ color: C.inkSoft }}>
            Step {step} of 2
          </div>
          <h2 className="f-serif text-2xl mb-8">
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
              {ERROR_MESSAGES[authError] || ERROR_MESSAGES.default}
            </div>
          )}

          {step === 1 ? (
            <div className="flex flex-col gap-6">
              <Input
                label="Institute code"
                placeholder="e.g. ALPH-1001"
                value={instituteCode}
                onChange={(e) => setInstituteCode(e.target.value.toUpperCase())}
                error={fieldErrors.instituteCode}
                hint="Format: 3–4 letters, hyphen, 4 digits"
              />
              <Button variant="primary" size="lg" onClick={handleStep1}>
                Continue
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <div
                className="flex items-center justify-between px-3 py-2 f-sans text-xs"
                style={{
                  background: C.paperDeep,
                  border: `1px solid ${C.line}`,
                }}
              >
                <span className="f-mono">{instituteCode}</span>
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
                label="Email"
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
