"use client";

import { useState } from "react";
import { ApiError, login, resendOtp, signUp, verifyOtp } from "../lib/api-client";
import styles from "./services.module.css";

/** Sign up, log in or confirm a phone number without leaving the request. */
export default function AuthPanel({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<"signup" | "login" | "code">("signup");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  async function run(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNote("");
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    void run(async () => {
      if (mode === "code") {
        await verifyOtp(phone, code.trim());
        return onDone();
      }
      if (mode === "login") {
        try {
          await login(phone, password);
        } catch (e) {
          if (!(e instanceof ApiError) || e.code !== "PHONE_UNVERIFIED") throw e;
          setMode("code");
          await resendOtp(phone);
          return setNote("We sent a code to your phone.");
        }
        return onDone();
      }
      const result = await signUp({ name: name.trim(), phone, password });
      if (!result.otpRequired) {
        await login(phone, password);
        return onDone();
      }
      setMode("code");
      setNote(
        result.verificationDelivery === "failed"
          ? "We couldn't send your code. Tap “Send a new code”."
          : result.verificationDelivery === "cooldown"
            ? "We sent you a code a moment ago. Please use that one."
            : "We sent a 6-digit code to your phone.",
      );
    });
  };

  return (
    <form onSubmit={submit} className={styles.stack}>
      <h2>{mode === "code" ? "Enter your code" : mode === "login" ? "Log in to send" : "Create your account to send"}</h2>
      <p className={styles.hint}>
        {mode === "code" ? `Sent to ${phone}` : "Your request is saved here. The same account works in the Zikorra app."}
      </p>
      {mode === "signup" && (
        <label className={styles.field}>
          Your name
          <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} autoComplete="name" />
        </label>
      )}
      {mode !== "code" && (
        <>
          <label className={styles.field}>
            Phone number
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required type="tel" autoComplete="tel" placeholder="0803 123 4567" />
          </label>
          <label className={styles.field}>
            Password
            <input value={password} onChange={(e) => setPassword(e.target.value)} required type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} />
          </label>
          {mode === "signup" && (
            <p className={styles.hint}>
              At least 8 characters, with a capital letter, a small letter, a number and a symbol.
            </p>
          )}
        </>
      )}
      {mode === "code" && (
        <label className={styles.field}>
          6-digit code
          <input value={code} onChange={(e) => setCode(e.target.value)} required inputMode="numeric" autoComplete="one-time-code" maxLength={6} />
        </label>
      )}
      {note && <p className={styles.notice} role="status">{note}</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button className={styles.primary} disabled={busy}>
        {busy ? "Please wait…" : mode === "code" ? "Confirm and send" : mode === "login" ? "Log in and send" : "Create account"}
      </button>
      {mode === "code" ? (
        <button type="button" className={styles.link} disabled={busy} onClick={() => run(async () => {
          await resendOtp(phone);
          setNote("We sent a new code.");
        })}>
          Send a new code
        </button>
      ) : (
        <button type="button" className={styles.link} disabled={busy} onClick={() => {
          setError("");
          setMode(mode === "login" ? "signup" : "login");
        }}>
          {mode === "login" ? "I'm new here" : "I already have an account"}
        </button>
      )}
    </form>
  );
}
