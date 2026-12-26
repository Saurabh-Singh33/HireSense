import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import AuthLayout from "../../components/layout/AuthLayout.jsx";

export default function ForgotPassword() {
  return (
    <AuthLayout
      eyebrow="Account access"
      title="Password reset is coming later"
      description="We have not connected an email provider yet, so password reset emails cannot be sent."
    >
      <div className="space-y-5">
        <div className="flex gap-3 rounded-lg border border-[#e8e6df] bg-white p-4 text-sm leading-6 text-[#686960]">
          <Mail size={19} className="mt-0.5 shrink-0 text-[#75866a]" />
          <p>No email has been sent. Reset delivery will be enabled when HireSense has a configured email provider.</p>
        </div>
        <div className="flex items-start gap-2 text-xs leading-5 text-[#77776e]">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#75866a]" />
          <p>For your privacy, the future reset flow will not reveal whether an email address has an account.</p>
        </div>
        <Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-[#596c50] hover:underline">
          <ArrowLeft size={16} /> Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
