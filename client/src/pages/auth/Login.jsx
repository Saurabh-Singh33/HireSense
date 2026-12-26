import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import FormField from "../../components/common/FormField.jsx";
import InlineAlert from "../../components/common/InlineAlert.jsx";
import PasswordField from "../../components/common/PasswordField.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { getApiErrorMessage, validateEmail } from "../../utils/validation.js";

function destinationForRole(role) {
  return role === "recruiter" ? "/recruiter/dashboard" : "/candidate/dashboard";
}

export default function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(location.state?.notice || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!validateEmail(values.email)) nextErrors.email = "Enter a valid email address.";
    if (!values.password) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setFormError("");
    try {
      const user = await login({ email: values.email.trim().toLowerCase(), password: values.password });
      navigate(destinationForRole(user.role), { replace: true });
    } catch (error) {
      setFormError(getApiErrorMessage(error, "We could not sign you in. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout eyebrow="Welcome back" title="Sign in to HireSense" description="Pick up where your next opportunity begins.">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <InlineAlert>{formError}</InlineAlert>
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
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="password" className="text-sm font-medium text-[#35362f]">Password</label>
            <Link to="/forgot-password" className="text-sm font-medium text-[#687a5e] hover:text-[#4e6047]">Forgot password?</Link>
          </div>
          <PasswordField
            id="password"
            label=""
            value={values.password}
            onChange={updateField}
            autoComplete="current-password"
            error={errors.password}
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-12 w-full items-center justify-center rounded-lg bg-[#75866a] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#65765a] disabled:cursor-wait disabled:opacity-65"
        >
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
        <p className="pt-1 text-center text-sm text-[#77776e]">
          New to HireSense?{" "}
          <Link to="/register" className="font-semibold text-[#596c50] hover:underline">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
