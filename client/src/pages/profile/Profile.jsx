import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import FormField from "../../components/common/FormField.jsx";
import InlineAlert from "../../components/common/InlineAlert.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import authService from "../../services/authService.js";
import { getApiErrorMessage } from "../../utils/validation.js";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user.name);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    authService.getProfile()
      .then((profile) => {
        if (active) setName(profile.name);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, "We could not load your profile."));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (name.trim().length < 2) {
      setError("Your name must have at least 2 characters.");
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({ name: name.trim() });
      setSuccess("Your profile has been updated.");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "We could not update your profile."));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#75866a]">Account settings</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#24251f]">Your profile</h1>
        <p className="mt-2 text-sm leading-6 text-[#77776e]">Keep the details on your HireSense account up to date.</p>
      </div>

      <section className="mt-8 max-w-2xl border-y border-[#e8e6df] py-7">
        {isLoading ? (
          <p role="status" className="text-sm text-[#77776e]">Loading your profile…</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <InlineAlert>{error}</InlineAlert>
            {success && <p role="status" className="rounded-lg border border-[#dfe4da] bg-[#eef1eb] px-3.5 py-3 text-sm text-[#53664b]">{success}</p>}
            <FormField
              id="profile-name"
              label="Full name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
                setSuccess("");
              }}
              autoComplete="name"
            />
            <FormField
              id="profile-email"
              label="Email address"
              value={user.email}
              disabled
              required={false}
            />
            <div className="space-y-2">
              <p className="text-sm font-medium text-[#35362f]">Account role</p>
              <p className="inline-flex rounded-full bg-[#eef1eb] px-3 py-1.5 text-xs font-medium capitalize text-[#596c50]">{user.role}</p>
              <p className="text-xs text-[#929187]">Your account role cannot be changed from profile settings.</p>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="h-11 rounded-lg bg-[#75866a] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#65765a] disabled:cursor-wait disabled:opacity-65"
            >
              {isSaving ? "Saving changes…" : "Save changes"}
            </button>
          </form>
        )}
      </section>
    </DashboardLayout>
  );
}
