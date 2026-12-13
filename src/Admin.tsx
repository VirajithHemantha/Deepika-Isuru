import React, { useEffect, useRef, useState } from "react";
import { Copy, Link as LinkIcon, MessageCircle } from "lucide-react";
import {
  brideName,
  buildGuestLink,
  buildMessage,
  cleanName,
  getDisplayName,
  getGreeting,
  groomName,
  prefixes,
  type PrefixLabel,
} from "./invitation";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // The clipboard API needs HTTPS and permission; fall back to a temporary selection.
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    return copied;
  }
}

const fieldClass =
  "w-full rounded-xl border border-theme-300 bg-white px-4 py-3 text-base text-theme-900 placeholder:text-stone-400 focus:outline-none focus:border-theme-600 focus:ring-2 focus:ring-theme-200";
const copyButtonClass =
  "flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-theme-700 px-4 py-3 text-sm font-semibold text-theme-800 transition-colors hover:bg-theme-100 disabled:cursor-not-allowed disabled:border-stone-200 disabled:text-stone-400 disabled:hover:bg-transparent";

export default function Admin() {
  const [prefix, setPrefix] = useState<PrefixLabel>("Mr.");
  const [guestName, setGuestName] = useState("");
  const [generated, setGenerated] = useState<{ link: string; message: string } | null>(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);

  const hasName = cleanName(guestName) !== "";
  const displayName = hasName ? getDisplayName(prefix, guestName) : "";
  const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);

  useEffect(() => {
    document.title = `Invitation Links | ${brideName} & ${groomName}`;
    return () => window.clearTimeout(toastTimer.current);
  }, []);

  const generate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasName) return;
    const link = buildGuestLink(window.location.origin, prefix, guestName);
    setGenerated({ link, message: buildMessage(displayName, link) });
  };

  const copy = async (text: string, success: string) => {
    const copied = await copyText(text);
    setToast(copied ? success : "Couldn't copy. Please select the text and copy it.");
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2500);
  };

  return (
    <main className="h-[100dvh] overflow-y-auto bg-theme-50 px-4 py-10 font-montserrat text-theme-900 md:py-16">
      <div className="mx-auto w-full max-w-xl">
        <header className="mb-8 text-center">
          <p className="font-playball text-4xl text-theme-800 md:text-5xl">{brideName} & {groomName}</p>
          <h1 className="mt-3 text-base text-theme-600">Create a personal invitation link</h1>
        </header>

        <form onSubmit={generate} className="space-y-5 rounded-2xl border border-theme-200 bg-white p-5 md:p-8">
          <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
            <div>
              <label htmlFor="prefix" className="mb-2 block text-sm font-semibold text-theme-700">Select Prefix</label>
              <select
                id="prefix"
                value={prefix}
                onChange={(e) => { setPrefix(e.target.value as PrefixLabel); setGenerated(null); }}
                className={fieldClass}
              >
                {prefixes.map(({ label }) => <option key={label} value={label}>{label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="guest" className="mb-2 block text-sm font-semibold text-theme-700">Guest Name</label>
              <input
                id="guest"
                type="text"
                required
                maxLength={80}
                autoComplete="off"
                value={guestName}
                onChange={(e) => { setGuestName(e.target.value); setGenerated(null); }}
                placeholder="e.g. Sanjaya"
                className={fieldClass}
              />
            </div>
          </div>

          <div className="rounded-xl bg-theme-50 px-4 py-3">
            <p className="text-sm text-theme-600">Greeting preview</p>
            <p className="mt-1 break-words text-lg font-semibold">
              {hasName ? getGreeting(displayName) : <span className="font-normal text-stone-500">Enter a guest name</span>}
            </p>
          </div>

          <button
            type="submit"
            disabled={!hasName}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-theme-800 px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-theme-900 disabled:cursor-not-allowed disabled:bg-theme-300"
          >
            <LinkIcon className="h-4 w-4" aria-hidden="true" />
            Generate Link
          </button>

          {generated && (
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-sm font-semibold text-theme-700">Generated link</p>
                <a href={generated.link} target="_blank" rel="noreferrer" className="block break-all rounded-xl border border-theme-300 bg-theme-50 px-4 py-3 text-sm text-theme-800 underline underline-offset-4">
                  {generated.link}
                </a>
                {isLocal && (
                  <p className="mt-2 text-sm text-amber-800">
                    This link only works on this computer. Open /admin on the published website to make links for guests.
                  </p>
                )}
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold text-theme-700">Message preview</p>
                <p className="whitespace-pre-wrap break-words rounded-xl border border-theme-200 px-4 py-3 text-sm leading-relaxed">{generated.message}</p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" disabled={!generated} onClick={() => generated && copy(generated.link, "Link copied!")} className={copyButtonClass}>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy Link Only
            </button>
            <button type="button" disabled={!generated} onClick={() => generated && copy(generated.message, "Message copied!")} className={copyButtonClass}>
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Copy Full Message
            </button>
          </div>
        </form>
      </div>

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-6 flex justify-center">
        {toast && <p className="rounded-full bg-theme-900 px-6 py-3 text-sm font-semibold text-white shadow-lg">{toast}</p>}
      </div>
    </main>
  );
}
