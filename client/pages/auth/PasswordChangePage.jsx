import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Navigate } from "react-router-dom";
import {
  changePassword,
  cancelPasswordChange,
  clearError,
  selectAuthStatus,
  selectAuthError,
  selectPasswordChangeToken,
} from "../../store/slices/authSlice";
import { C } from "../../src/components/ui/token";
import { Button } from "../../src/components/ui/Button";
import { Input } from "../../src/components/ui/Input";

const ERROR_MESSAGES = {
  BadRequest: "Password does not meet the requirements listed on the left.",
  TokenExpired:
    "Your password change session has expired. Please sign in again to start over.",
  RateLimited: "Too many attempts. Please wait before trying again.",
  default: "Something went wrong. Please try again.",
};

function validate(newPassword, confirmPassword) {
  const errors = {};
  if (!newPassword) {
    errors.newPassword = "Password is required";
    return errors;
  }
  if (newPassword.length < 8) errors.newPassword = "At least 8 characters";
  else if (!/[A-Z]/.test(newPassword))
    errors.newPassword = "Must include an uppercase letter";
  else if (!/[a-z]/.test(newPassword))
    errors.newPassword = "Must include a lowercase letter";
  else if (!/\d/.test(newPassword)) errors.newPassword = "Must include a digit";
  else if (!/[!@&]/.test(newPassword))
    errors.newPassword = "Must include ! @ or &";
  if (!confirmPassword) errors.confirmPassword = "Please confirm your password";
  else if (newPassword !== confirmPassword)
    errors.confirmPassword = "Passwords do not match";
  return errors;
}

export function PasswordChangePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const authStatus = useSelector(selectAuthStatus);
  const authError = useSelector(selectAuthError);
  const storeToken = useSelector(selectPasswordChangeToken);
  const isLoading = authStatus === "loading";

  const [passwordChangeToken] = useState(storeToken);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState(false);

  if (!passwordChangeToken) {
    return <Navigate to="/login" replace />;
  }

  async function handleSubmit() {
    const errors = validate(newPassword, confirmPassword);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    dispatch(clearError());
    const result = await dispatch(
      changePassword({ newPassword, confirmPassword, passwordChangeToken }),
    );
    if (changePassword.fulfilled.match(result)) {
      setSuccess(true);
      setTimeout(
        () =>
          navigate("/login", {
            state: {
              message:
                "Password changed. Please sign in with your new password.",
            },
            replace: true,
          }),
        1800,
      );
    }
  }

  function handleDifferentAccount() {
    dispatch(cancelPasswordChange());
    navigate("/login", { replace: true });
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
            Password change
            <br />
            required
          </h1>
          <p
            className="f-sans text-sm mb-8"
            style={{ opacity: 0.65, maxWidth: 300, lineHeight: 1.6 }}
          >
            Your account was created with a temporary password. Set a new one to
            continue.
          </p>
        </div>
        <div style={{ borderTop: `1px solid ${C.inkSoft}`, paddingTop: 16 }}>
          <div className="f-sans text-xs mb-3" style={{ opacity: 0.6 }}>
            PASSWORD REQUIREMENTS
          </div>
          {[
            "At least 8 characters",
            "One uppercase letter (A–Z)",
            "One lowercase letter (a–z)",
            "One digit (0–9)",
            "One special character: ! @ or &",
          ].map((rule) => (
            <div key={rule} className="flex items-center gap-2 mb-1.5">
              <span
                className="w-1 h-1 shrink-0"
                style={{ background: C.brass }}
              />
              <span className="f-sans text-xs" style={{ opacity: 0.7 }}>
                {rule}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full md:w-[56%] flex items-center justify-center p-8 md:p-16">
        <div className="w-full" style={{ maxWidth: 360 }}>
          <h2 className="f-serif text-2xl mb-8">Set your new password</h2>
          {success ? (
            <div
              className="f-sans text-sm px-4 py-4"
              style={{
                background: "#EAF3EE",
                color: C.green,
                borderLeft: `3px solid ${C.green}`,
              }}
            >
              Password changed successfully. Taking you to sign in…
            </div>
          ) : (
            <>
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
              <div className="flex flex-col gap-6">
                <Input
                  label="New password"
                  placeholder="••••••••••"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  error={fieldErrors.newPassword}
                />
                <Input
                  label="Confirm new password"
                  placeholder="••••••••••"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  error={fieldErrors.confirmPassword}
                />
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={isLoading}
                >
                  {isLoading ? "Saving…" : "Set new password"}
                </Button>
                <button
                  onClick={handleDifferentAccount}
                  className="f-sans text-xs text-center"
                  style={{
                    color: C.inkSoft,
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Sign in with a different account
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
