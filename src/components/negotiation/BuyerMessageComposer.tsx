import { Check, Copy, Mail, RotateCw } from "lucide-react";
import { useState } from "react";

interface BuyerMessageComposerProps {
  subject: string;
  message: string;
  onChangeMessage: (value: string) => void;
  onRegenerate: () => void;
}

export function BuyerMessageComposer({
  subject,
  message,
  onChangeMessage,
  onRegenerate,
}: BuyerMessageComposerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const fullText = `Subject: ${subject}\n\n${message}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy method when Clipboard API is unavailable
      const textarea = document.createElement("textarea");
      textarea.value = fullText;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Mail size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 sm:text-lg">
              Buyer Negotiation Message
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Editable email draft generated from your actual PO and costing
              findings
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRegenerate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCw size={14} />
            Regenerate Message
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied!" : "Copy Message"}
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs">
        <span className="font-semibold text-slate-500">Subject: </span>
        <span className="font-semibold text-slate-900">{subject}</span>
      </div>

      <label htmlFor="buyer-negotiation-email" className="sr-only">
        Editable Buyer Negotiation Email
      </label>
      <textarea
        id="buyer-negotiation-email"
        rows={13}
        value={message}
        onChange={(e) => onChangeMessage(e.target.value)}
        className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50/40 p-4 text-xs leading-relaxed text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
      />
    </section>
  );
}
