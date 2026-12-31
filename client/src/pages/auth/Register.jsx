import { Check, UserRound, UsersRound } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import FormField from "../../components/common/FormField.jsx";
import InlineAlert from "../../components/common/InlineAlert.jsx";
import PasswordField from "../../components/common/PasswordField.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import {
  getApiErrorMessage,
  passwordRequirements,
  validateEmail
} from "../../utils/validation.js";

const roleOptions = [
  { id: "candidate", title: "Candidate", description: "Explore your next opportunity.", Icon: UserRound },
  { id: "recruiter", title: "Recruiter", description: "Build a more thoughtful pipeline.", Icon: UsersRound }
];

const passwordLabels = [
  ["length", "8+ characters"],
  ["lowercase", "Lowercase"],
  ["uppercase", "Uppercase"],
  ["number", "A number"]
];

function destinationForRole(role) {
  return role === "recruiter" ? "/recruiter/dashboard" : "/candidate/dashboard";
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "candidate",
    termsAccepted: false
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const requirements = passwordRequirements(values.password);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setValues((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (values.name.trim().length < 2) nextErrors.name = "Enter your full name.";
    if (!validateEmail(values.email)) nextErrors.email = "Enter a valid email address.";
    for (const [key, message] of [
      ["length", "Use 8–72 characters."],
      ["lowercase", "Add a lowercase letter."],
      ["uppercase", "Add an uppercase letter."],
      ["number", "Add a number."]
    ]) {
      if (!requirements[key]) nextErrors.password = message;
    }
    if (values.password !== values.confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    if (!values.termsAccepted) nextErrors.termsAccepted = "Accept the terms to continue.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setFormError("");
    try {
      const user = await register({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        confirmPassword: values.confirmPassword,
        role: values.role,
        termsAccepted: true
      });
      navigate(destinationForRole(user.role), { replace: true });
    } catch (error) {
      setFormError(getApiErrorMessage(error, "We could not create your account. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout eyebrow="A considered start" title="Create your account" description="A few details are all it takes to get started." compact>
      <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
        <InlineAlert>{formError}</InlineAlert>
        <FormField
          id="name"
          label="Full name"
          value={values.name}
          onChange={updateField}
          placeholder="Your name"
          autoComplete="name"
          error={errors.name}
        />
        <FormField
          id="email"
          label="Email address"
          type="email"
          value={values.email}
          onChange={updateField}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordField
            id="password"
            label="Password"
            value={values.password}
            onChange={updateField}
            autoComplete="new-password"
            error={errors.password}
          />
          <PasswordField
            id="confirmPassword"
            label="Confirm password"
            value={values.confirmPassword}
            onChange={updateField}
            autoComplete="new-password"
            error={errors.confirmPassword}
          />
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[0.68rem]">
          {passwordLabels.map(([key, label]) => (
            <span key={key} className={`inline-flex items-center gap-1 ${requirements[key] ? "text-[#65765a]" : "text-[#929187]"}`}>
              <Check size={12} strokeWidth={2.5} /> {label}
            </span>
          ))}
        </div>
        <fieldset role="radiogroup" aria-label="Account role">
          <legend className="mb-1.5 text-sm font-medium text-[#35362f]">I am joining as a</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {roleOptions.map(({ id, title, description, Icon }) => {
              const selected = values.role === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setValues((current) => ({ ...current, role: id }))}
                  className={`flex min-h-[64px] items-start gap-3 rounded-lg border p-2.5 text-left transition-colors ${
                    selected ? "border-[#75866a] bg-[#f1f3ee]" : "border-[#e8e6df] bg-white hover:border-[#c9c8be]"
                  }`}
                >
                  <Icon size={18} className={selected ? "mt-0.5 text-[#687a5e]" : "mt-0.5 text-[#8e8e83]"} />
                  <span>
                    <span className="block text-sm font-semibold text-[#35362f]">{title}</span>
                    <span className="mt-1 block text-xs leading-4 text-[#77776e]">{description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="space-y-1">
          <label className="flex items-start gap-2.5 text-xs leading-5 text-[#77776e]">
            <input
              type="checkbox"
              name="termsAccepted"
              checked={values.termsAccepted}
              onChange={updateField}
              className="mt-1 size-3.5 accent-[#75866a]"
            />
            <span>I agree to the HireSense terms and privacy policy.</span>
          </label>
          {errors.termsAccepted && <p className="pl-6 text-xs text-[#a43f35]">{errors.termsAccepted}</p>}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-11 w-full items-center justify-center rounded-lg bg-[#75866a] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#65765a] disabled:cursor-wait disabled:opacity-65"
        >
          {isSubmitting ? "Creating your account…" : "Create account"}
        </button>
        <p className="pt-1 text-center text-sm text-[#77776e]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#596c50] hover:underline">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
