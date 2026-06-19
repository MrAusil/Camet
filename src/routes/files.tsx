import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, Pill } from "@/components/site/PageHeader";
import { Card, GhostButton, PrimaryButton, Section } from "@/components/site/Primitives";
import { Upload, Image as ImageIcon, FileText, Film, FileArchive, Search, Folder } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/files")({
  head: () => ({ meta: [{ title: "Files — Camet" }] }),
  component: Files,
});

const FILES = [
  { name: "Hero-v4.fig", kind: "design", size: "12 MB", color: "oklch(0.66 0.24 295)", v: 4, who: "Aarav" },
  { name: "Brand-reel.mp4", kind: "video", size: "84 MB", color: "oklch(0.62 0.21 25)", v: 2, who: "Diego" },
  { name: "Onboarding-guide.pdf", kind: "doc", size: "3.4 MB", color: "oklch(0.72 0.19 250)", v: 1, who: "Sneha" },
  { name: "Source-bundle.zip", kind: "archive", size: "142 MB", color: "oklch(0.78 0.16 80)", v: 3, who: "Leo" },
  { name: "Cover-shot.jpg", kind: "image", size: "5.1 MB", color: "oklch(0.7 0.18 160)", v: 1, who: "Mei" },
  { name: "Pitch-final.pdf", kind: "doc", size: "9.8 MB", color: "oklch(0.68 0.22 320)", v: 7, who: "Priya" },
  { name: "Logo-system.fig", kind: "design", size: "22 MB", color: "oklch(0.7 0.17 200)", v: 2, who: "Ava" },
  { name: "Demo-walkthrough.mp4", kind: "video", size: "210 MB", color: "oklch(0.6 0.22 290)", v: 1, who: "Noah" },
];

const ICONS: Record<string, typeof ImageIcon> = { image: ImageIcon, video: Film, doc: FileText, archive: FileArchive, design: ImageIcon };

function Files() {
  const [dragOver, setDragOver] = useState(false);
  return (
    <SiteShell>
      <PageHeader
        eyebrow="File workspace"
        title="Drop, version, deliver."
        description="A unified file vault with previews, version history, and one-click handover."
        actions={<><GhostButton><Folder className="h-3.5 w-3.5" /> New folder</GhostButton><PrimaryButton><Upload className="h-3.5 w-3.5" /> Upload</PrimaryButton></>}
      />
      <Section className="!py-12 space-y-6">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); }}
          className={`rounded-2xl border-2 border-dashed p-10 text-center transition ${dragOver ? "border-electric bg-electric/5" : "border-soft bg-white/[0.02]"}`}
        >
          <Upload className={`mx-auto h-8 w-8 mb-3 ${dragOver ? "text-electric" : "text-muted-foreground"}`} />
          <div className="text-sm font-medium">Drag & drop files here</div>
          <div className="text-xs text-muted-foreground mt-1">Up to 500 MB · images, video, PDF, docs, source files</div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input placeholder="Search files…" className="w-full pl-9 pr-3 py-2 rounded-lg border border-soft bg-white/[0.03] text-sm outline-none focus:border-electric/50" />
          </div>
          <div className="ml-auto flex items-center gap-1">
            {["All", "Design", "Video", "Docs", "Archives"].map(t => (
              <button key={t} className="px-3 py-1.5 text-xs rounded-md border border-soft hover:bg-white/[0.05]">{t}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {FILES.map(f => {
            const Icon = ICONS[f.kind] ?? FileText;
            return (
              <Card key={f.name} className="!p-0 overflow-hidden">
                <div className="relative aspect-[4/3]" style={{ background: `linear-gradient(135deg, ${f.color}, oklch(0.2 0.02 265))` }}>
                  <div className="absolute inset-0 bg-dotgrid opacity-25" />
                  <Icon className="absolute inset-0 m-auto h-10 w-10 text-white/80" />
                  <Pill tone="default"><span className="!text-white">v{f.v}</span></Pill>
                </div>
                <div className="p-3">
                  <div className="text-sm font-medium truncate">{f.name}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{f.size} · by {f.who}</div>
                </div>
              </Card>
            );
          })}
        </div>
      </Section>
    </SiteShell>
  );
}
