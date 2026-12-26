"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  ScanFace,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { extractLocalImageDescriptor } from "@/lib/faceDescriptor";
import { useGalleryStore } from "@/store/useGalleryStore";

export type UploadModalTab = "scan" | "enroll" | "upload";

interface UploadEnrollModalProps {
  open: boolean;
  initialTab: UploadModalTab;
  onClose: () => void;
}

export function UploadEnrollModal({
  open,
  initialTab,
  onClose,
}: UploadEnrollModalProps) {
  const people = useGalleryStore((s) => s.people);
  const addPerson = useGalleryStore((s) => s.addPerson);
  const addLocalPhotos = useGalleryStore((s) => s.addLocalPhotos);
  const setCustomQueryEmbedding = useGalleryStore(
    (s) => s.setCustomQueryEmbedding
  );

  const [tab, setTab] = useState<UploadModalTab>(initialTab);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Camera scan state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [starting, setStarting] = useState(false);
  const cameraRequest = useRef(0);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Enroll person state
  const [newPersonName, setNewPersonName] = useState("");
  const [enrollPreview, setEnrollPreview] = useState<string | null>(null);
  const [enrollVec, setEnrollVec] = useState<number[] | undefined>(undefined);

  // Upload local photos state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [taggedPersonIds, setTaggedPersonIds] = useState<string[]>(() =>
    people[0] ? [people[0].id] : []
  );
  const [cameraLabel, setCameraLabel] = useState("Sony FX3");
  const [lensLabel, setLensLabel] = useState("50mm f/1.4 GM");

  useEffect(() => {
    setTab(initialTab);
    setStatusMsg(null);
  }, [initialTab, open]);

  const stopCamera = () => {
    cameraRequest.current++;
    setStarting(false);
    if (videoRef.current) videoRef.current.srcObject = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!open || tab !== "scan") {
      stopCamera();
    }
    return () => stopCamera();
  }, [open, tab]);

  if (!open) return null;

  const startCamera = async () => {
    if (starting || streamRef.current) return;
    const request = ++cameraRequest.current;
    setStarting(true);
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 } },
      });
      const video = videoRef.current;
      if (request !== cameraRequest.current || !video) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();
      if (request !== cameraRequest.current) return;
      setStarting(false);
      setCameraActive(true);
    } catch {
      if (request !== cameraRequest.current) return;
      stopCamera();
      setCameraError(
        "Camera permission denied or unavailable. Upload a reference selfie below instead."
      );
    }
  };

  const captureWebcamFace = async () => {
    if (!videoRef.current?.videoWidth) return;
    const { vec } = await extractLocalImageDescriptor(videoRef.current);
    setCustomQueryEmbedding(vec, "Live Webcam Scan");
    stopCamera();
    setStatusMsg(
      "Live descriptor extracted locally and sent to the biometric Web Worker."
    );
  };

  const handleImageError = () => {
    setStatusMsg("Cannot read this image. Choose a valid PNG, JPEG or WebP file.");
  };

  const handleReferencePhotoScan = async (file: File | undefined) => {
    if (!file) return;
    const { vec } = await extractLocalImageDescriptor(file);
    setCustomQueryEmbedding(vec, `Scan: ${file.name}`);
    setStatusMsg(
      `Computed 128-D local descriptor for "${file.name}" and matched in Web Worker.`
    );
  };

  const handleEnrollFile = async (file: File | undefined) => {
    if (!file) return;
    const { vec, previewUrl } = await extractLocalImageDescriptor(file);
    setEnrollVec(vec);
    setEnrollPreview(previewUrl);
  };

  const handleCreatePerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPersonName.trim()) return;
    const created = addPerson(newPersonName, enrollVec);
    setTaggedPersonIds((prev) => [created.id, ...prev]);
    setNewPersonName("");
    setEnrollPreview(null);
    setEnrollVec(undefined);
    setStatusMsg(
      `Enrolled "${created.label}" (${people.length + 1} total attendees).`
    );
  };

  const toggleTagPerson = (id: string) => {
    setTaggedPersonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleUploadLocal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) return;

    const chosenPeople = people.filter((p) => taggedPersonIds.includes(p.id));

    const prepared = await Promise.all(
      selectedFiles.map(async (file) => {
        const { vec, previewUrl } = await extractLocalImageDescriptor(file);
        const embeddings =
          chosenPeople.length > 0
            ? chosenPeople.map((p) => p.vec)
            : [vec];
        return {
          title: file.name.replace(/\.[^.]+$/, ""),
          url: previewUrl,
          isGroup: chosenPeople.length > 1,
          faceIds: chosenPeople.map((p) => p.id),
          embeddings,
          exif: {
            camera: cameraLabel,
            lens: lensLabel,
            iso: 400,
            shutter: "1/250s",
          },
        };
      })
    );

    addLocalPhotos(prepared);
    setSelectedFiles([]);
    setStatusMsg(
      `Added ${prepared.length} local photo(s) into the gallery. Changes stay in this tab.`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div>
            <h2 className="font-serif text-xl font-semibold">
              Local Profile &amp; Photo Manager
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Image similarity demo. Use test photos only. Reloading clears your session.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 text-xs font-medium">
          {[
            { id: "scan" as const, label: "Compare Image", icon: ScanFace },
            { id: "enroll" as const, label: "Add Person", icon: UserPlus },
            { id: "upload" as const, label: "Upload Photos", icon: ImagePlus },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setStatusMsg(null);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 transition ${
                  active
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="max-h-[65vh] space-y-5 overflow-y-auto p-6">
          {statusMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {tab === "scan" && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-zinc-950 p-4 text-center">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  hidden={!cameraActive}
                  className="mx-auto mb-3 aspect-video max-h-56 w-full rounded-xl object-cover"
                />
                {cameraActive ? (
                  <div className="space-y-3">
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => captureWebcamFace().catch(() => {
                          stopCamera();
                          handleImageError();
                        })}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        <Camera className="h-3.5 w-3.5" /> Capture &amp; Match
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="rounded-xl bg-white/10 px-4 py-2 text-xs text-white hover:bg-white/20"
                      >
                        Stop Camera
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="py-6">
                    <ScanFace className="mx-auto h-10 w-10 text-cyan-400" />
                    <p className="mt-2 text-sm font-medium text-white">
                      Local Image Comparison
                    </p>
                    <p className="mx-auto mt-1 max-w-sm text-xs text-zinc-400">
                      Use your webcam or pick a reference portrait from your
                      computer to compute a 128-D local descriptor.
                    </p>
                    {cameraError && (
                      <p className="mt-2 text-xs text-amber-400">
                        {cameraError}
                      </p>
                    )}
                    <button
                      type="button"
                      disabled={starting}
                      onClick={startCamera}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      <Camera className="h-3.5 w-3.5" /> Start Webcam Scan
                    </button>
                  </div>
                )}
              </div>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 text-center transition hover:border-indigo-500/50">
                <Upload className="h-5 w-5 text-indigo-500" />
                <span className="mt-2 text-xs font-medium">
                  Or upload a reference selfie / portrait image
                </span>
                <span className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  PNG, JPG, WebP — processed strictly in memory
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleReferencePhotoScan(e.target.files?.[0]).catch(handleImageError)}
                />
              </label>
            </div>
          )}

          {tab === "enroll" && (
            <form onSubmit={handleCreatePerson} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium">
                  Person / Attendee Name (Unlimited capacity)
                </label>
                <input
                  type="text"
                  required
                  value={newPersonName}
                  onChange={(e) => setNewPersonName(e.target.value)}
                  placeholder="e.g., Anand Kumar, Ananya, Guest #51..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition hover:border-indigo-500/50">
                {enrollPreview ? (
                  <img
                    src={enrollPreview}
                    alt="Reference preview"
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                    <ImagePlus className="h-5 w-5" />
                  </div>
                )}
                <div className="text-xs">
                  <p className="font-medium">
                    Optional: Bind reference face photo
                  </p>
                  <p className="text-[var(--text-muted)]">
                    Leave empty to use a generated demo profile
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleEnrollFile(e.target.files?.[0]).catch(() => {
                    setEnrollVec(undefined);
                    setEnrollPreview(null);
                    handleImageError();
                  })}
                />
              </label>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-3 text-xs font-semibold text-white shadow-md hover:brightness-110"
              >
                <UserPlus className="h-4 w-4" /> Enroll Person into Gallery
              </button>
            </form>
          )}

          {tab === "upload" && (
            <form onSubmit={event => handleUploadLocal(event).catch(handleImageError)} className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 text-center transition hover:border-indigo-500/50">
                <Upload className="h-6 w-6 text-cyan-500" />
                <span className="mt-2 text-xs font-semibold">
                  {selectedFiles.length > 0
                    ? `${selectedFiles.length} local photo(s) selected`
                    : "Choose local photos from your computer"}
                </span>
                <span className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Supports multi-select for solo portraits and large group shots
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    setSelectedFiles(Array.from(e.target.files ?? []))
                  }
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] text-[var(--text-muted)]">
                    Camera Body
                  </label>
                  <input
                    type="text"
                    value={cameraLabel}
                    onChange={(e) => setCameraLabel(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-[var(--text-muted)]">
                    Lens
                  </label>
                  <input
                    type="text"
                    value={lensLabel}
                    onChange={(e) => setLensLabel(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Users className="h-3.5 w-3.5 text-indigo-500" />
                    Tag People in Uploaded Frames ({taggedPersonIds.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setTaggedPersonIds(people.slice(0, 15).map((p) => p.id))
                    }
                    className="text-[11px] text-indigo-500 hover:underline dark:text-cyan-300"
                  >
                    Select 15-person group
                  </button>
                </div>
                <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
                  {people.map((p) => {
                    const selected = taggedPersonIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleTagPerson(p.id)}
                        className={`rounded-full px-2.5 py-1 text-[11px] transition ${
                          selected
                            ? "bg-indigo-600 text-white"
                            : "bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={selectedFiles.length === 0}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-3 text-xs font-semibold text-white shadow-md hover:brightness-110 disabled:opacity-45"
              >
                <ImagePlus className="h-4 w-4" /> Add to Biometric Gallery
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
