import { CopyButton } from "@/components/copy-button";

/** A sign-in message to pass on. It is shown one time: a reload does not bring it back. */
export function SignInMessage({ text }: { text: string }) {
  return (
    <div className="space-y-2 rounded-lg border border-line bg-paper p-3">
      <p className="text-xs text-muted">Copy this now and send it. It is not shown again.</p>
      <pre className="whitespace-pre-wrap break-words font-mono text-[13px] text-ink">{text}</pre>
      <CopyButton text={text} label="Copy message" />
    </div>
  );
}
