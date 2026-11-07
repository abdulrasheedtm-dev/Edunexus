import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setInstituteCode } from "../../store/slices/authSlice";
import { C } from "../../src/components/ui/token";
import { Button } from "../../src/components/ui/Button";
import { Input } from "../../src/components/ui/Input";
import { FormSection } from "../../src/components/ui/FormSection";

const ONBOARDING_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/v1/init/onboarding`;

const CODE_RE = /^[A-Z]{3,4}-\d{4}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s\-()]{7,15}$/;
const EMPTY = {
  key: "",
  institutionCode: "",
  institutionName: "",
  institutionEmail: "",
  phone: "",
  ownerName: "",
  ownerEmail: "",
  password: "",
};

function passwordProblem(pw) {
  if (pw.length < 8) return "At least 8 characters";
  if (!/[A-Z]/.test(pw)) return "Must include an uppercase letter";
  if (!/[a-z]/.test(pw)) return "Must include a lowercase letter";
  if (!/\d/.test(pw)) return "Must include a digit";
  if (!/[!@&]/.test(pw)) return "Must include one of ! @ &";
  return null;
}

function generatePassword() {
  const pick = (chars, n) => {
    const buf = new Uint32Array(n);
    crypto.getRandomValues(buf);
    return Array.from(buf, (v) => chars[v % chars.length]);
  };
  const chars = [
    ...pick("ABCDEFGHJKLMNPQRSTUVWXYZ", 3),
    ...pick("abcdefghijkmnpqrstuvwxyz", 5),
    ...pick("23456789", 2),
    ...pick("!@&", 2),
  ];
  const rnd = new Uint32Array(chars.length);
  crypto.getRandomValues(rnd);
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = rnd[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function explainFailure(status, body) {
  if (status === 401 || status === 403)
    return "The onboarding key was not accepted. Check it and try again.";
  if (status === 409)
    return "That institute code or owner email already exists.";
  if (status === 429) return "Too many attempts. Wait a moment and try again.";
  if (status === 400) {
    const msgs = Array.isArray(body?.details)
      ? body.details
          .slice(0, 4)
          .map((d) => d?.msg)
          .filter(Boolean)
      : [];
    return msgs.length
      ? msgs.join(" · ")
      : body?.message || "The server rejected some of these details.";
  }
  if (status >= 500) return "The server hit an error. Try again later.";
  return body?.message || "Something went wrong.";
}

export function OnboardingPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [copyState, setCopyState] = useState("idle");
  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  function validate() {
    const e = {};
    if (!form.key.trim()) e.key = "The onboarding key is required";
    if (!form.institutionCode.trim())
      e.institutionCode = "Institute code is required";
    else if (!CODE_RE.test(form.institutionCode.trim()))
      e.institutionCode =
        "Use 3 or 4 capital letters, a hyphen and 4 digits, for example ABCD-1001";
    if (!form.institutionName.trim())
      e.institutionName = "Institution name is required";
    if (!form.institutionEmail.trim())
      e.institutionEmail = "Institution email is required";
    else if (!EMAIL_RE.test(form.institutionEmail.trim()))
      e.institutionEmail = "Enter a valid email address";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (!PHONE_RE.test(form.phone.trim()))
      e.phone =
        "Enter 7–15 digits; spaces, dashes, brackets and a leading + are allowed";
    if (!form.ownerName.trim()) e.ownerName = "Owner's name is required";
    if (!form.ownerEmail.trim()) e.ownerEmail = "Owner's email is required";
    else if (!EMAIL_RE.test(form.ownerEmail.trim()))
      e.ownerEmail = "Enter a valid email address";
    const pw = passwordProblem(form.password);
    if (pw) e.password = pw;
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setBusy(true);
    setBanner(null);
    const code = form.institutionCode.trim();
    const ownerEmail = form.ownerEmail.trim().toLowerCase();
    try {
      const res = await fetch(ONBOARDING_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-edunexus-onboarding-key": form.key.trim(),
        },
        credentials: "omit",
        body: JSON.stringify({
          institutionCode: code,
          institution_name: form.institutionName.trim(),
          institution_email: form.institutionEmail.trim(),
          phone: form.phone.trim(),
          user_name: form.ownerName.trim(),
          email: ownerEmail,
          password: form.password,
        }),
      });
      let body = null;
      try {
        body = await res.json();
      } catch {
        /* no JSON body */
      }
      if (!res.ok) {
        setBanner(explainFailure(res.status, body));
        return;
      }
      const r = body?.createdResponse || {};
      setResult({
        institutionName: r.institutionName || form.institutionName.trim(),
        institutionCode: r.institutionCode || code,
        ownerId: r.userInstitutionalId || "",
        ownerEmail: r.userEmail || ownerEmail,
        password: form.password,
      });
      setForm((f) => ({ ...f, key: "", password: "" }));
    } catch {
      setBanner(
        "Could not reach the server. Check that the backend is running. If it is, its CORS settings must allow this page's address and the header x-edunexus-onboarding-key.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(
        `Institute code: ${result.institutionCode}\nEmail: ${result.ownerEmail}\nTemporary password: ${result.password}`,
      );
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    setTimeout(() => setCopyState("idle"), 2500);
  }

  function reset() {
    setForm(EMPTY);
    setErrors({});
    setBanner(null);
    setResult(null);
    setCopyState("idle");
  }

  function goToSignIn() {
    dispatch(setInstituteCode(result.institutionCode));
    navigate("/login");
  }

  return (
    <div
      className="f-sans w-full min-h-screen flex flex-col md:flex-row"
      style={{ background: C.paper, color: C.ink }}
    >
      <div
        className="w-full md:w-[38%] flex flex-col justify-between p-8 md:p-12"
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
            Set up a new
            <br />
            institution
          </h1>
          <p
            className="f-sans text-sm"
            style={{ opacity: 0.65, maxWidth: 300, lineHeight: 1.6 }}
          >
            Creates the institution and its first owner. Every other account is
            created by the owner after signing in.
          </p>
        </div>
        <div
          className="f-sans text-xs mt-10"
          style={{ opacity: 0.55, maxWidth: 300, lineHeight: 1.6 }}
        >
          For the person setting up the system only. The onboarding key is typed
          here each time, is not saved anywhere, and is cleared once the
          institution has been created.
        </div>
      </div>

      <div className="w-full md:w-[62%] flex items-start justify-center p-8 md:p-14 overflow-y-auto">
        <div className="w-full" style={{ maxWidth: 460 }}>
          {result ? (
            <>
              <h2 className="f-serif text-2xl mb-6">Institution created</h2>
              <div
                className="f-sans text-xs px-3 py-2.5 mb-5"
                style={{
                  background: "#EAF3EE",
                  color: C.green,
                  borderLeft: `3px solid ${C.green}`,
                }}
              >
                Share these sign-in details with the owner. The temporary
                password is shown only now.
              </div>
              <div style={{ border: `1px solid ${C.line}` }}>
                {[
                  {
                    label: "Institution",
                    value: result.institutionName,
                    mono: false,
                  },
                  {
                    label: "Institute code",
                    value: result.institutionCode,
                    mono: true,
                  },
                  {
                    label: "Owner's ID",
                    value: result.ownerId || "Shown on the Users page",
                    mono: true,
                  },
                  {
                    label: "Owner's email",
                    value: result.ownerEmail,
                    mono: false,
                  },
                  {
                    label: "Temporary password",
                    value: result.password,
                    mono: true,
                  },
                ].map((r, i, arr) => (
                  <div
                    key={r.label}
                    className="grid px-4 py-3 items-center"
                    style={{
                      gridTemplateColumns: "150px 1fr",
                      borderBottom:
                        i < arr.length - 1 ? `1px solid ${C.line}` : "none",
                    }}
                  >
                    <span
                      className="f-sans text-xs"
                      style={{ color: C.inkSoft }}
                    >
                      {r.label}
                    </span>
                    <span className={`text-sm ${r.mono ? "f-mono" : "f-sans"}`}>
                      {r.value}
                    </span>
                  </div>
                ))}
              </div>
              <div
                className="f-sans text-xs mt-3 mb-6"
                style={{ color: C.inkSoft }}
              >
                The owner is asked to choose a new password the first time they
                sign in.
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant={copyState === "copied" ? "primary" : "secondary"}
                  onClick={handleCopy}
                >
                  {copyState === "copied"
                    ? "Copied ✓"
                    : copyState === "failed"
                      ? "Copy failed. Select the text and copy it."
                      : "Copy sign-in details"}
                </Button>
                <Button variant="secondary" onClick={reset}>
                  Set up another
                </Button>
                <Button variant="primary" onClick={goToSignIn}>
                  Go to sign in
                </Button>
              </div>
            </>
          ) : (
            <>
              <h2 className="f-serif text-2xl mb-6">
                Institution and owner details
              </h2>

              {banner && (
                <div
                  className="f-sans text-xs px-3 py-2.5 mb-5"
                  style={{
                    background: "#F5EAEA",
                    color: C.oxblood,
                    borderLeft: `3px solid ${C.oxblood}`,
                  }}
                >
                  {banner}
                </div>
              )}

              <div className="flex flex-col gap-7">
                <FormSection title="Authorization">
                  <Input
                    label="Onboarding key"
                    type="password"
                    placeholder="Provided by whoever runs the server"
                    value={form.key}
                    onChange={set("key")}
                    error={errors.key}
                    hint="Typed each time. Not stored."
                  />
                </FormSection>

                <FormSection title="Institution">
                  <Input
                    label="Institute code"
                    placeholder="e.g. ABCD-1001"
                    value={form.institutionCode}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        institutionCode: e.target.value.toUpperCase(),
                      }))
                    }
                    error={errors.institutionCode}
                    hint="3 or 4 capital letters, a hyphen and 4 digits. People sign in with it, and it cannot be changed."
                  />
                  <Input
                    label="Institution name"
                    placeholder="e.g. Ashcroft Institute"
                    value={form.institutionName}
                    onChange={set("institutionName")}
                    error={errors.institutionName}
                  />
                  <Input
                    label="Institution email"
                    type="email"
                    placeholder="admin@institution.edu"
                    value={form.institutionEmail}
                    onChange={set("institutionEmail")}
                    error={errors.institutionEmail}
                  />
                  <Input
                    label="Institution phone"
                    placeholder="e.g. +91 98765 43210"
                    value={form.phone}
                    onChange={set("phone")}
                    error={errors.phone}
                  />
                </FormSection>

                <FormSection title="Owner account">
                  <Input
                    label="Owner's full name"
                    placeholder="e.g. Asha Verma"
                    value={form.ownerName}
                    onChange={set("ownerName")}
                    error={errors.ownerName}
                  />
                  <Input
                    label="Owner's email"
                    type="email"
                    placeholder="owner@institution.edu"
                    value={form.ownerEmail}
                    onChange={set("ownerEmail")}
                    error={errors.ownerEmail}
                    hint="Used to sign in. It must be unique across the whole system."
                  />
                  <div className="flex items-end gap-3">
                    <div className="flex-1">
                      <Input
                        label="Temporary password"
                        value={form.password}
                        onChange={set("password")}
                        error={errors.password}
                        hint="At least 8 characters with upper and lower case, a digit and one of ! @ &"
                      />
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setForm((f) => ({ ...f, password: generatePassword() }))
                      }
                    >
                      Generate
                    </Button>
                  </div>
                </FormSection>

                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={busy}
                >
                  {busy ? "Creating…" : "Create institution"}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
