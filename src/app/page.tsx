"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { BiometricControlBar } from "@/components/BiometricControlBar";
import { GalleryGrid } from "@/components/GalleryGrid";
import { HeroStage } from "@/components/HeroStage";
import { Navbar } from "@/components/Navbar";
import { Logo } from "@/components/Logo";
import { ShareGalleryModal } from "@/components/ShareGalleryModal";
import { StudioLightbox } from "@/components/StudioLightbox";
import { UploadEnrollModal, type UploadModalTab } from "@/components/UploadEnrollModal";
import { useBiometricWorker } from "@/hooks/useBiometricWorker";
import { useGalleryStore } from "@/store/useGalleryStore";
import { WandCursor } from "@/components/WandCursor";

export default function HomePage() {
  useBiometricWorker();

  const initDataset = useGalleryStore((s) => s.initDataset);
  const setActivePerson = useGalleryStore((s) => s.setActivePerson);
  const setVeilEnabled = useGalleryStore((s) => s.setVeilEnabled);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadTab, setUploadTab] = useState<UploadModalTab>("scan");
  const [shareOpen, setShareOpen] = useState(false);

  // Hydrate shared link parameters (?person=...&veil=...&people=...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const peopleParam = Number(params.get("people"));
    if (Number.isInteger(peopleParam) && peopleParam >= 2) {
      const group = Number(params.get("group"));
      const groupSize = Number.isInteger(group) && group >= 2 ? group : Math.max(25, Math.floor(peopleParam / 3));
      initDataset(peopleParam, groupSize);
    }
    const veilParam = params.get("veil");
    if (veilParam === "0") setVeilEnabled(false);
    if (veilParam === "1") setVeilEnabled(true);

    const personParam = params.get("person");
    if (personParam === "guest" || (!personParam && (params.has("veil") || params.has("people")))) {
      setActivePerson(null);
    } else if (personParam) {
      setActivePerson(personParam);
    }
  }, [initDataset, setActivePerson, setVeilEnabled]);

  const openModal = (tab: UploadModalTab) => {
    setUploadTab(tab);
    setUploadOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <WandCursor />

      <Navbar
        onOpenUpload={() => openModal("upload")}
        onOpenShare={() => setShareOpen(true)}
      />

      <main>
        <HeroStage onOpenScan={() => openModal("scan")} />

        <BiometricControlBar
          onOpenEnroll={() => openModal("enroll")}
          onOpenScan={() => openModal("scan")}
        />

        <div id="gallery" className="scroll-mt-48"><GalleryGrid /></div>
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[var(--text-muted)] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Logo size={16} className="text-indigo-500" />
            <span className="font-serif text-sm font-semibold text-[var(--text-primary)]">
              LensVeil
            </span>
            <span>· Editorial Portrait Gallery Demo</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>
              Local demo only. Reloading clears uploads and edits.
            </span>
          </div>
        </div>
      </footer>

      <StudioLightbox />

      <UploadEnrollModal
        open={uploadOpen}
        initialTab={uploadTab}
        onClose={() => setUploadOpen(false)}
      />

      <ShareGalleryModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
      />
    </div>
  );
}