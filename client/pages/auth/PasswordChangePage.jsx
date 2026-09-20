import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  changePassword,
  logout,
  clearError,
  selectAuthStatus,
  selectAuthError,
  selectUser,
  selectRole,
} from "../../store/slices/authSlice";
import { C } from "../../src/components/ui/token";
import { Button } from "../../src/components/ui/Button";
import { Input } from "../../src/components/ui/Input";
function getErrorMessage(errorType) {
  const map = {
    BadRequest: "New password does not meet requirements.",
    Unauthorized: "Current password is incorrect.",
    ServiceUnavailable: "Service unavailable. Please try again.",
    default: "Something went wrong. Please try again.",
  };
  return map[errorType] || map.default;
}
export function PasswordChangePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const role = useSelector(selectRole);
  const authStatus = useSelector(selectAuthStatus);
  const authError = useSelector(selectAuthError);
  const isLoading = authStatus === "loading";
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState(false);
  function validate() {
    const errors = {};
    if (!currentPassword.trim())
      errors.currentPassword = "Current password is required";
    if (!newPassword.trim()) errors.newPassword = "New password is required";
    if (newPassword.length < 8)
      errors.newPassword = "Password must be at least 8 characters";
    if (newPassword !== confirmPassword)
      errors.confirmPassword = "Passwords do not match";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }
  async function handleSubmit() {
    if (!validate()) return;
    dispatch(clearError());
    const result = await dispatch(
      changePassword({ currentPassword, newPassword }),
    );
    if (changePassword.fulfilled.match(result)) {
      setSuccess(true);
      await dispatch(logout());
      setTimeout(() => {
        navigate("/login", {
          state: {
            message:
              "Password changed successfully. Please sign in with your new password.",
          },
          replace: true,
        });
      }, 1800);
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
            Password change
            <br />
            required
          </h1>
          <p
            className="f-sans text-sm mb-8"
            style={{ opacity: 0.65, maxWidth: 300, lineHeight: 1.6 }}
          >
            Your account was issued a temporary password. You must set a new one
            before accessing the system.
          </p>
          {user && (
            <div
              style={{ borderTop: `1px solid ${C.inkSoft}`, paddingTop: 16 }}
            >
              <div className="f-mono text-xs mb-1" style={{ opacity: 0.5 }}>
                SIGNED IN AS
              </div>
              <div className="f-sans text-sm">{user.name}</div>
              <div
                className="f-mono text-xs mt-0.5 capitalize"
                style={{ color: "#D9C48C" }}
              >
                {role}
              </div>
            </div>
          )}
        </div>
        <div style={{ borderTop: `1px solid ${C.inkSoft}`, paddingTop: 16 }}>
          <div className="f-sans text-xs mb-3" style={{ opacity: 0.6 }}>
            PASSWORD REQUIREMENTS
          </div>
          {[
            "At least 8 characters",
            "Different from your temporary password",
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
          <h2 className="f-serif text-2xl mb-8" style={{ color: C.ink }}>
            Set your new password
          </h2>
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
                  {getErrorMessage(authError)}
                </div>
              )}

              <div className="flex flex-col gap-6">
                <Input
                  label="Current (temporary) password"
                  placeholder="••••••••••"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  error={fieldErrors.currentPassword}
                />
                <Input
                  label="New password"
                  placeholder="••••••••••"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  error={fieldErrors.newPassword}
                  hint="Minimum 8 characters"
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
                  onClick={async () => {
                    await dispatch(logout());
                    navigate("/login", { replace: true });
                  }}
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
