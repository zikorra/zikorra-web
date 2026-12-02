"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import AppInvite from "../components/AppInvite";
import { ApiError, requestService, restoreSession } from "../lib/api-client";
import type { Service } from "../lib/catalog";
import { formatLagos, lagosInstant } from "../lib/service-time";
import AuthPanel from "./AuthPanel";
import styles from "./services.module.css";

type Point = { latitude: number; longitude: number };
type Match = Point & { label: string };
type Photo = { file: File; url: string };

const STEPS = ["The job", "Where and when", "Check and send"];
const MAX_PHOTOS = 10;
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

function Choice({ name, checked, onChange, title, text }: {
  name: string; checked: boolean; onChange: () => void; title: string; text?: string;
}) {
  return (
    <label className={styles.choice}>
      <input type="radio" name={name} checked={checked} onChange={onChange} />
      <span><strong>{title}</strong>{text && <small>{text}</small>}</span>
    </label>
  );
}

export default function RequestForm({ root, options }: { root: Service; options: Service[] }) {
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState(root.id);
  const [description, setDescription] = useState("");
  const [inspection, setInspection] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [address, setAddress] = useState("");
  // A point found from typed text only counts for that exact text. A GPS point
  // is where the visitor is standing, so it stays while they type the address.
  const [pin, setPin] = useState<{ point: Point; text: string | null } | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [asap, setAsap] = useState(true);
  const [when, setWhen] = useState("");
  const [needsAuth, setNeedsAuth] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sending = useRef(false);
  const submission = useRef<{ key: string; requestId: string } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const photosRef = useRef(photos);

  useEffect(() => { photosRef.current = photos; }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [step, sent]);

  const selected = options.find((o) => o.id === serviceId) ?? root;
  const policy = selected.inspectionPolicy ?? "NEVER";
  const fee = selected.inspectionFee
    ? `₦${selected.inspectionFee.toLocaleString("en-NG")}, which counts toward the job`
    : "a fee we tell you first, which counts toward the job";
  const text = address.trim();
  const point = pin && (pin.text === null || pin.text === text) ? pin.point : null;
  const isGps = pin?.text === null;

  const go = (next: number) => {
    setError("");
    setNeedsAuth(false);
    setStep(next);
  };

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function addPhotos(event: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    const ok = files.filter((f) => f.type.startsWith("image/") && f.size <= MAX_PHOTO_BYTES);
    const room = ok.slice(0, MAX_PHOTOS - photos.length);
    setError(
      ok.length < files.length
        ? "Photos must be images of 10MB or less."
        : room.length < ok.length
          ? `You can add up to ${MAX_PHOTOS} photos.`
          : "",
    );
    setPhotos([...photos, ...room.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  }

  const useLocation = () =>
    run(async () => {
      if (!navigator.geolocation) throw new Error("This browser can't share your location.");
      const position = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 20_000, enableHighAccuracy: true }),
      ).catch(() => {
        throw new Error("We couldn't get your location. Allow location access and try again.");
      });
      setMatches([]);
      setPin({
        point: { latitude: position.coords.latitude, longitude: position.coords.longitude },
        text: null,
      });
    });

  const next = () =>
    run(async () => {
      if (step === 0) {
        if (description.trim().length < 10) throw new Error("Describe the job in at least 10 characters.");
        return go(1);
      }
      if (!asap && !lagosInstant(when)) throw new Error("Choose a date and time in the future.");
      if (text.length < 5) throw new Error("Enter the full address.");
      if (point) return go(2);
      const response = await fetch("/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: text }),
      }).catch(() => null);
      if (!response?.ok)
        throw new Error("We can't look up addresses right now. If you're at the address, use your current location.");
      const { results } = (await response.json()) as { results: Match[] };
      if (!results.length)
        throw new Error("We couldn't find that address. Add the street number, area and state.");
      setMatches(results);
    });

  const send = () =>
    run(async () => {
      if (sending.current || !point) return;
      sending.current = true;
      try {
        const scheduledAt = asap ? null : lagosInstant(when);
        if (!asap && !scheduledAt) {
          go(1);
          throw new Error("That time has passed. Choose a new one.");
        }
        if (!(await restoreSession())) return setNeedsAuth(true);
        const fields: Record<string, string> = {
          managedRequest: "true",
          categoryId: selected.id,
          description: description.trim(),
          asap: String(asap),
          address: text,
          latitude: String(point.latitude),
          longitude: String(point.longitude),
          ...(scheduledAt && { scheduledAt: scheduledAt.toISOString() }),
          ...(inspection && policy === "WHEN_NEEDED" && { inspection: "true" }),
        };
        // Retrying the same request reuses its ID, so it can't be booked twice.
        const key = JSON.stringify([fields, photos.map((p) => p.url)]);
        if (submission.current?.key !== key)
          submission.current = { key, requestId: crypto.randomUUID() };
        const form = new FormData();
        form.append("requestId", submission.current.requestId);
        for (const [name, value] of Object.entries(fields)) form.append(name, value);
        for (const photo of photos) form.append("photos", photo.file);
        try {
          await requestService(form);
        } catch (e) {
          if (e instanceof ApiError && e.status === 401) return setNeedsAuth(true);
          throw e;
        }
        setNeedsAuth(false);
        setSent(true);
      } finally {
        sending.current = false;
      }
    });

  if (sent)
    return (
      <div className={styles.panel}>
        <h1 ref={heading} tabIndex={-1} className={styles.title}>Request sent</h1>
        <p className={styles.lead}>
          We have your {selected.name} request and will prepare a price. Nothing is booked until you approve it.
        </p>
        <AppInvite
          title="Know the moment your price is ready"
          text="The Zikorra app sends you a notification, lets you chat with your artisan and shows them on a map as they travel to you."
        />
      </div>
    );

  return (
    <div className={styles.panel}>
      <ol className={styles.steps} aria-label="Progress">
        {STEPS.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined} data-done={i <= step}>{label}</li>
        ))}
      </ol>
      <h1 ref={heading} tabIndex={-1} className={styles.title}>
        {[`${root.name}: what do you need?`, "Where and when?", "Check your request"][step]}
      </h1>

      {step === 0 && (
        <div className={styles.stack}>
          {options.length > 0 && (
            <fieldset className={styles.choices}>
              <legend>Choose the closest match</legend>
              {options.map((o) => (
                <Choice key={o.id} name="service" title={o.name} checked={selected.id === o.id} onChange={() => setServiceId(o.id)} />
              ))}
              <Choice name="service" title="Something else" checked={selected.id === root.id} onChange={() => setServiceId(root.id)} />
            </fieldset>
          )}
          <label className={styles.field}>
            Describe the job
            <textarea rows={5} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What needs fixing or doing?" />
          </label>
          <div className={styles.field}>
            <span id="photos-label">Photos (optional, {photos.length} of {MAX_PHOTOS})</span>
            <div className={styles.photos}>
              {photos.map((photo, i) => (
                <div key={photo.url}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                  <img src={photo.url} alt={`Photo ${i + 1}`} />
                  <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => {
                    URL.revokeObjectURL(photo.url);
                    setPhotos(photos.filter((p) => p !== photo));
                  }}><X size={14} /></button>
                </div>
              ))}
            </div>
            {photos.length < MAX_PHOTOS && (
              <input type="file" accept="image/*" multiple onChange={addPhotos} aria-labelledby="photos-label" />
            )}
          </div>
          {policy === "ALWAYS" && (
            <p className={styles.notice}>
              This service starts with an inspection visit for {fee}. After that, we price the work for you to approve.
            </p>
          )}
          {policy === "WHEN_NEEDED" && (
            <fieldset className={styles.choices}>
              <legend>Do you know what needs doing?</legend>
              <Choice name="inspection" title="Yes, price the job" text="We price it from your description and photos." checked={!inspection} onChange={() => setInspection(false)} />
              <Choice name="inspection" title="Not sure, inspect it first" text={`An artisan checks it for ${fee}.`} checked={inspection} onChange={() => setInspection(true)} />
            </fieldset>
          )}
        </div>
      )}

      {step === 1 && (
        <div className={styles.stack}>
          <label className={styles.field}>
            Full address
            <input value={address} autoComplete="street-address" maxLength={300} placeholder="Street number, street, area and state"
              onChange={(e) => { setAddress(e.target.value); setMatches([]); }} />
          </label>
          {isGps ? (
            <p className={styles.notice} role="status">
              Map pin set to where you are now.{" "}
              <button type="button" className={styles.link} onClick={() => setPin(null)}>Remove</button>
            </p>
          ) : (
            <button type="button" className={styles.secondary} disabled={busy} onClick={useLocation}>
              I&apos;m at this address now. Use my location
            </button>
          )}
          {matches.length > 0 && (
            <fieldset className={styles.choices}>
              <legend>Which one is right?</legend>
              {matches.map((m) => (
                <Choice key={`${m.latitude},${m.longitude}`} name="match" title={m.label}
                  checked={point?.latitude === m.latitude && point?.longitude === m.longitude}
                  onChange={() => setPin({ point: { latitude: m.latitude, longitude: m.longitude }, text })} />
              ))}
            </fieldset>
          )}
          <fieldset className={styles.choices}>
            <legend>When works for you?</legend>
            <Choice name="when" title="As soon as possible" checked={asap} onChange={() => setAsap(true)} />
            <Choice name="when" title="Pick a date and time" checked={!asap} onChange={() => setAsap(false)} />
          </fieldset>
          {!asap && (
            <label className={styles.field}>
              Date and time (Lagos time)
              <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
            </label>
          )}
        </div>
      )}

      {step === 2 && (
        <dl className={styles.summary}>
          <dt>Service</dt><dd>{selected.name}</dd>
          <dt>Job</dt><dd>{description.trim()}</dd>
          <dt>Photos</dt><dd>{photos.length || "None"}</dd>
          <dt>Address</dt><dd>{text}</dd>
          <dt>Time</dt><dd>{asap ? "As soon as possible" : formatLagos(new Date(`${when}:00+01:00`))}</dd>
          {(policy === "ALWAYS" || (policy === "WHEN_NEEDED" && inspection)) && (<><dt>Inspection</dt><dd>Yes, for {fee}</dd></>)}
        </dl>
      )}

      {error && <p className={styles.error} role="alert">{error}</p>}

      {step === 2 && needsAuth ? (
        <AuthPanel onDone={send} />
      ) : (
        <div className={styles.row}>
          {step > 0 && <button type="button" className={styles.secondary} disabled={busy} onClick={() => go(step - 1)}>Back</button>}
          <button type="button" className={styles.primary} disabled={busy} onClick={step === 2 ? send : next}>
            {busy ? "Please wait…" : step === 2 ? "Send request" : "Continue"}
          </button>
        </div>
      )}
      {step === 2 && needsAuth && (
        <button type="button" className={styles.link} disabled={busy} onClick={() => go(1)}>Back to my request</button>
      )}
      {step === 2 && <p className={styles.hint}>Sending is free. You approve the price before anything is booked.</p>}
    </div>
  );
}
