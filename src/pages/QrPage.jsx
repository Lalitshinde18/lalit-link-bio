import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { AdminCard } from "../components/AdminCard.jsx";
import { Icon } from "../components/Icon.jsx";

export function QrPage({ qrSettings, onQrSettingsChange }) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    QRCode.toDataURL(qrSettings.profileUrl || window.location.origin, {
      width: qrSettings.width,
      margin: qrSettings.margin,
      color: {
        dark: qrSettings.foreground,
        light: qrSettings.background,
      },
    })
      .then((url) => {
        if (mounted) {
          setQrDataUrl(url);
          setError("");
        }
      })
      .catch(() => {
        if (mounted) setError("QR code could not be generated. Check the URL and color settings.");
      });
    return () => {
      mounted = false;
    };
  }, [qrSettings]);

  function update(field, value) {
    setMessage("");
    onQrSettingsChange({ ...qrSettings, [field]: value });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(qrSettings.profileUrl);
      setMessage("Profile link copied.");
    } catch {
      setMessage("Copy failed. Select and copy the URL manually.");
    }
  }

  function downloadQr() {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = "lalit-profile-qr.png";
    link.click();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <AdminCard className="text-center">
        <div className="mx-auto grid h-72 w-72 place-items-center rounded-[32px] bg-white p-4">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="QR code for public profile" className="h-full w-full rounded-2xl" />
          ) : (
            <p className="text-sm font-semibold text-[#13121b]">Generating QR...</p>
          )}
        </div>
        <h2 className="mt-5 text-lg font-bold">Profile QR Code</h2>
        <p className="mt-2 break-all text-sm text-text-muted">{qrSettings.profileUrl}</p>
        {error && <p className="mt-3 text-sm font-semibold text-[#ffdad6]">{error}</p>}
      </AdminCard>
      <AdminCard>
        <h2 className="text-lg font-bold">Share Profile</h2>
        <div className="mt-5 grid gap-4">
          <label className="grid gap-2 text-sm font-semibold text-text-muted">
            Public Profile URL
            <input className="form-input" value={qrSettings.profileUrl} onChange={(event) => update("profileUrl", event.target.value)} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-text-muted">
              Foreground
              <input className="form-input h-12 p-2" type="color" value={qrSettings.foreground} onChange={(event) => update("foreground", event.target.value)} />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-text-muted">
              Background
              <input className="form-input h-12 p-2" type="color" value={qrSettings.background} onChange={(event) => update("background", event.target.value)} />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-semibold text-text-muted">
            QR Size: {qrSettings.width}px
            <input type="range" min="180" max="420" value={qrSettings.width} onChange={(event) => update("width", Number(event.target.value))} />
          </label>
          {message && (
            <div className="rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary">
              {message}
            </div>
          )}
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-bold text-[#210f63]"
          >
            <Icon name="Copy" className="h-4 w-4" />
            Copy Profile Link
          </button>
          <button
            type="button"
            onClick={downloadQr}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-bold"
          >
            <Icon name="QrCode" className="h-4 w-4" />
            Download QR
          </button>
        </div>
      </AdminCard>
    </div>
  );
}
