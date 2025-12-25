"use client";

import { useState, useEffect } from "react";
import QRCode from "qrcode";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEvents } from "@/app/context/EventContext";

export default function Home() {
  const [eventName, setEventName] = useState("");
  const [eventDesc, setEventDesc] = useState("");
  const [images, setImages] = useState<FileList | null>(null);
  const [qrText, setQrText] = useState("");
  const [qr, setQr] = useState<string | null>(null);
  const [darkColor, setDarkColor] = useState("#000000FF");
  const [lightColor, setLightColor] = useState("#FFBF6000");

  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const { events, loading: eventsLoading, error, createEvent } = useEvents();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  const opts = {
    errorCorrectionLevel: "L" as const,
    type: "image/png" as const,
    quality: 0.3,
    margin: 1,
    color: { dark: darkColor, light: lightColor },
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // TODO: upload images if needed & get URLs
    const success = await createEvent({
      name: eventName,
      description: eventDesc,
      image: "", // replace with uploaded result if needed
    });

    if (!success) return;

    // Generate QR only if DB save succeeded
    QRCode.toDataURL(qrText || eventName, opts, (err, url) => {
      if (err) return console.error(err);
      setQr(url);
    });

    setEventName("");
    setEventDesc("");
    setImages(null);
    setQrText("");
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-100 py-8 px-4 sm:px-6 lg:px-8">
      {/* Navbar */}
      <nav className="flex items-center justify-between py-4 px-2 sm:px-6 mb-8 bg-white/80 shadow rounded-2xl max-w-2xl mx-auto mt-4">
        <span className="text-xl sm:text-2xl font-bold text-blue-700">
          Event QR Generator
        </span>
        <button
          onClick={logout}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-all text-sm sm:text-base"
        >
          Logout
        </button>
      </nav>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8">
          Event QR Generator
        </h1>

        {/* SINGLE FORM */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-xl p-6 space-y-6"
        >
          <div>
            <label className="font-semibold">Event Name</label>
            <input
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              required
              className="w-full px-4 py-3 border rounded-lg"
            />
          </div>

          <div>
            <label className="font-semibold">Event Description</label>
            <textarea
              value={eventDesc}
              onChange={(e) => setEventDesc(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border rounded-lg"
            />
          </div>

          <div>
            <label className="font-semibold">Event Images</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setImages(e.target.files)}
              className="w-full"
            />
          </div>

          <div>
            <label className="font-semibold">
              QR Code Content <span className="text-red-500">*</span>
            </label>
            <input
              value={qrText}
              onChange={(e) => setQrText(e.target.value)}
              required
              placeholder="https://yourevent.com/register"
              className="w-full px-4 py-3 border rounded-lg"
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="font-semibold">QR Dark Color</label>
              <input
                type="color"
                value={darkColor.slice(0, 7)}
                onChange={(e) => setDarkColor(e.target.value + "FF")}
                className="w-full h-10"
              />
            </div>

            <div className="flex-1">
              <label className="font-semibold">QR Light Color</label>
              <input
                type="color"
                value={lightColor.slice(0, 7)}
                onChange={(e) => setLightColor(e.target.value + "FF")}
                className="w-full h-10"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold"
          >
            Save Event & Generate QR
          </button>
        </form>

        {/* QR Preview */}
        {qr && (
          <div className="mt-8 text-center">
            <img src={qr} className="mx-auto w-40 h-40" />
            <a href={qr} download="event-qr.png" className="btn">
              Download QR
            </a>
          </div>
        )}

        {/* Events list under it */}
        {/* (keep your existing list code here) */}
      </div>
    </div>
  );
}
