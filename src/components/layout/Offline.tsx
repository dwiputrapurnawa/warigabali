"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Check, Download, Share, SquarePlus, WifiOff, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { exportProfiles, importProfiles } from "../wariga/profile-backup";
import { useLanguage } from "./preferences";

interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
}

function useInstallation() {
  const [prompt, setPrompt] = useState<InstallEvent>();
  const [ios, setIos] = useState(false);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const display = window.matchMedia?.("(display-mode: standalone)");
    const detect = () => setInstalled(Boolean(display?.matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone));
    const capture = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    const done = () => setInstalled(true);
    const ua = navigator.userAgent;
    queueMicrotask(() => setIos(/iPhone|iPad|iPod/.test(ua) && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)));
    queueMicrotask(detect);
    display?.addEventListener?.("change", detect);
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", done);
    return () => {
      display?.removeEventListener?.("change", detect);
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  return { available: !installed && (ios || prompt), prompt, clear: () => setPrompt(undefined) };
}

function useWorker() {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const [waiting, setWaiting] = useState<ServiceWorker>();
  const [failed, setFailed] = useState(false);
  const reload = useRef(false);
  useEffect(() => {
    if (process.env.NODE_ENV === "development" || !navigator.serviceWorker) return;
    const sw = navigator.serviceWorker;
    const controllerChange = () => {
      if (reload.current) window.location.reload();
    };
    sw.addEventListener("controllerchange", controllerChange);
    let disposed = false;
    let registration: ServiceWorkerRegistration | undefined;
    function watch() {
      const worker = registration?.installing;
      if (worker) worker.onstatechange = () => {
        if (worker.state === "installed" && registration?.active) setWaiting(worker);
        if (worker.state === "redundant" && !registration?.active) setFailed(true);
      };
    }
    sw.register("/sw.js", { updateViaCache: "none" }).then(result => {
      if (disposed) return;
      registration = result;
      if (result.waiting && result.active) setWaiting(result.waiting);
      result.addEventListener("updatefound", watch);
      watch();
      return sw.ready.then(active => {
        if (!disposed) {
          setRegistration(active);
          setFailed(false);
        }
      });
    }).catch(() => setFailed(true));
    return () => {
      disposed = true;
      registration?.removeEventListener("updatefound", watch);
      sw.removeEventListener("controllerchange", controllerChange);
    };
  }, []);
  function activate() {
    reload.current = true;
    waiting?.postMessage("activate");
  }
  return { registration, failed, waiting, activate, dismiss: () => setWaiting(undefined), show: setWaiting };
}

export function OfflineControls() {
  const id = useLanguage() === "id";
  const t = (a: string, b: string) => id ? a : b;
  const [offline, setOffline] = useState(false);
  const [panel, setPanel] = useState<"status" | "ios" | null>(null);
  const [toast, setToast] = useState("");
  const [feedback, setFeedback] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const install = useInstallation();
  const worker = useWorker();
  const { registration } = worker;
  const timer = useRef<number>(0);
  const opener = useRef<HTMLElement | null>(null);

  function notify(message: string, duration = 3000) {
    window.clearTimeout(timer.current);
    setToast(message);
    timer.current = window.setTimeout(() => setToast(""), duration);
  }

  useEffect(() => {
    if (!registration) return;
    try {
      if (localStorage.getItem("wariga.ready")) return;
      localStorage.setItem("wariga.ready", "1");
    } catch {
      // Without persistence, avoid repeating the announcement.
      return;
    }
    queueMicrotask(() => notify(id ? "Wariga Bali siap diakses tanpa internet" : "Wariga Bali is ready offline", 4000));
  }, [registration, id]);

  useEffect(() => {
    let disconnected = !navigator.onLine;
    let retry: number | undefined;
    let probe: AbortController | undefined;
    let verified = false;

    function stopRetry() {
      window.clearInterval(retry);
      retry = undefined;
      probe?.abort();
      probe = undefined;
    }

    async function checkConnection() {
      if (probe || document.hidden || !disconnected) return;
      const controller = new AbortController();
      probe = controller;
      const timeout = window.setTimeout(() => controller.abort(), 4000);
      try {
        // HEAD bypasses the worker's GET cache, even when onLine is stale.
        const response = await fetch("/favicon.svg", {
          method: "HEAD", cache: "no-store", redirect: "error", signal: controller.signal,
        });
        if (!controller.signal.aborted && response.ok &&
            response.headers.get("content-type")?.startsWith("image/svg+xml")) {
          verified = true;
          change(new Event("online"));
        }
      } catch {
        // Stay offline and try again on the next tick.
      } finally {
        window.clearTimeout(timeout);
        if (probe === controller) probe = undefined;
      }
    }
    function sync() {
      if (document.visibilityState === "hidden") return;
      if (verified && !navigator.onLine) return;
      change(new Event(navigator.onLine ? "online" : "offline"));
      if (disconnected) void checkConnection();
    }
    let disposed = false;
    queueMicrotask(() => { if (!disposed) sync(); });
    function change(event: Event) {
      const next = event.type === "offline";
      if (next) {
        verified = false;
        retry ??= window.setInterval(checkConnection, 5000);
      } else {
        stopRetry();
      }
      if (!next && disconnected) notify(id ? "Kembali online" : "Back online");
      disconnected = next;
      setOffline(next);
    }
    function external(event: MouseEvent) {
      const link = event.target instanceof Element && event.target.closest("a[href]");
      if (disconnected && link instanceof HTMLAnchorElement && link.origin !== location.origin &&
          /^https?:$/.test(link.protocol)) {
        event.preventDefault();
        notify(id ? "Tautan luar memerlukan koneksi internet" : "External links need an internet connection");
      }
    }
    window.addEventListener("pageshow", sync);
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("online", change);
    window.addEventListener("offline", change);
    document.addEventListener("click", external, true);
    return () => {
      disposed = true;
      stopRetry();
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("online", change);
      window.removeEventListener("offline", change);
      document.removeEventListener("click", external, true);
    };
  }, [id]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function open(view: "status" | "ios") {
    if (!panel) opener.current = document.activeElement as HTMLElement;
    setFeedback("");
    setPanel(view);
  }

  async function check() {
    if (!registration) return;
    setFeedback(t("Memeriksa…", "Checking…"));
    try {
      await registration.update();
      if (registration.installing) {
        const pending = registration.installing;
        await new Promise<void>(resolve => {
          pending.addEventListener("statechange", () => {
            if (["installed", "redundant", "activated"].includes(pending.state)) resolve();
          });
        });
        if (pending.state === "redundant") throw new Error();
      }
      if (registration.waiting) { worker.show(registration.waiting); setPanel(null); }
      else setFeedback(t("Versi sudah terbaru", "Up to date"));
    } catch {
      setFeedback(t("Belum dapat memeriksa pembaruan.", "Could not check for updates."));
    }
  }

  const trigger = install.available && (
    <button className="print:hidden" onClick={() => {
      if (!install.prompt) return open("ios");
      install.prompt.prompt().catch(() => {
        const message = t("Pemasangan belum tersedia", "Installation unavailable");
        if (panel) setFeedback(message);
        else notify(message);
      });
      install.clear();
    }}><Download size={15} />{t("Pasang Aplikasi", "Install App")}</button>
  );

  const position = "fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex w-fit max-w-[94vw] flex-col items-center gap-2 min-[960px]:bottom-5 print:hidden";
  return (
    <div className="offline-ui flex flex-wrap justify-center gap-x-5 text-xs print:hidden">
      <button className="print:hidden" onClick={() => open("status")}>{offline ? "Status Offline" : "Status Online"}</button>
      {trigger}
      <div className={position}>
        {offline && <button className="offline-chip print:hidden" onClick={() => open("status")}>
          <WifiOff size={15} />{t("Mode Offline · Tetap aktif", "Offline · Still active")}
        </button>}
        <div aria-live="polite" className="empty:hidden offline-chip print:hidden">{toast}</div>
        {worker.waiting && <div className="offline-chip print:hidden" aria-live="polite">
          {t("Pembaruan Wariga Bali tersedia", "Wariga Bali update available")}
          <button className="print:hidden" onClick={worker.activate}>{t("Muat Ulang", "Reload")}</button>
          <button className="print:hidden" onClick={worker.dismiss}>{t("Nanti", "Later")}</button>
        </div>}
      </div>
      <Dialog.Root open={!!panel} onOpenChange={value => { if (!value) setPanel(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--scrim)] print:hidden" />
          <Dialog.Content aria-describedby={undefined} onCloseAutoFocus={event => {
            event.preventDefault();
            opener.current?.focus();
          }} className="offline-ui fixed sm:left-1/2 sm:top-1/2 z-50 max-h-[88dvh] w-[min(92vw,26rem)] sm:-translate-1/2 overflow-auto rounded-2xl bg-surface p-5 text-sm text-foreground shadow-xl print:hidden">
            <div className="flex items-center justify-between gap-2">
              <Dialog.Title className="text-xl font-semibold">{panel === "ios" ? t("Pasang Aplikasi", "Install App") : t("Status Offline & Data", "Offline status & data")}</Dialog.Title>
              <Dialog.Close aria-label={t("Tutup", "Close")}><X size={18} /></Dialog.Close>
            </div>
            {panel === "ios" ? <>
              <ol className="my-5 list-decimal space-y-4 pl-5">
                <li>{t("Ketuk ikon", "Tap")} <Share className="inline" size={18} /> <strong>Bagikan (Share)</strong> {t("di bilah bawah Safari.", "in Safari’s bottom bar.")}</li>
                <li>{t("Gulir dan pilih", "Scroll and select")} <SquarePlus className="inline" size={18} /> <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.</li>
              </ol>
              <p>{t("Setelah siap, Wariga Bali dapat dibuka tanpa internet di iPhone atau iPad.", "Once ready, Wariga Bali works offline on iPhone and iPad.")}</p>
            </> : <>
              <p className="mt-3">{offline ? "Mode Offline" : "Online"} · {registration ? t("Siap offline", "Offline ready") : worker.failed || !navigator.serviceWorker ? t("Offline belum tersedia", "Offline unavailable") : t("Menyiapkan akses offline…", "Preparing offline access…")}</p>
              <button disabled={!registration || offline} onClick={check}>{t("Cek Pembaruan", "Check for updates")}</button>
              <h2 className="my-3 border-t border-subtle pt-4 font-semibold">{t("Fitur Aktif Offline", "Offline features")}</h2>
              <ul className="grid grid-cols-2 gap-2 text-xs">
                {["Kalender Bali", "Rainan", "Dewasa Ayu", "Otonan", "Pewacakan", "Petemon", "Bayuh Oton", t("Salin Ringkasan", "Copy summary"), t("Cetak PDF A4", "Print A4 PDF")].map(feature =>
                  <li key={feature} className="flex items-center gap-1">{registration && <Check size={14} className="text-palm" />}{feature}</li>)}
              </ul>
              <h2 className="my-3 border-t border-subtle pt-4 font-semibold">{t("Data Profil Lokal", "Local profiles")}</h2>
              <p className="text-muted">{t("Profil kelahiran tersimpan hanya di perangkat ini. Simpan berkas cadangan di tempat pribadi.", "Birth profiles stay on this device. Keep your backup private.")}</p>
              <div className="flex flex-wrap gap-x-4">
                <button onClick={() => {
                  const link = document.createElement("a");
                  link.href = URL.createObjectURL(new Blob([exportProfiles()], { type: "application/json" }));
                  link.download = "wariga-profil.json";
                  link.click();
                  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
                  setFeedback(t("Ekspor dimulai", "Export started"));
                }}>{t("Ekspor Profil (.json)", "Export profiles (.json)")}</button>
                <button onClick={() => input.current?.click()}>{t("Impor Profil (.json)", "Import profiles (.json)")}</button>
                <input ref={input} hidden type="file" accept=".json,application/json" onChange={async event => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  try {
                    importProfiles(await file.text());
                    setFeedback(t("Profil berhasil digabungkan", "Profiles merged"));
                  } catch {
                    setFeedback(t("Impor gagal. Periksa berkas JSON dan ruang penyimpanan.", "Import failed. Check the JSON file and device storage."));
                  }
                }} />
              </div>
              <p aria-live="polite">{feedback}</p>
              {trigger}
            </>}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
