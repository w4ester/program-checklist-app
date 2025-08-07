import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/**
 * Program Checklist Dashboard 🗂️
 * ------------------------------------------------------------
 * Tracks each Program of Study as it moves through three states:
 *    • needs‑edits → ready → purgatory
 * Changes are persisted to localStorage so they survive refreshes.
 */

/* ------------------------------------------------------------------
   TYPES (JSDoc – no TypeScript build step needed)                   */
/** @typedef {"needs-edits" | "ready" | "purgatory"} Status */
/** @typedef {{ id:string; cluster:string; name:string; status:Status; owner?:string }} Program */

/* ------------------------------------------------------------------
   SEED DATA                                                         */
/** @type {Program[]} */
const defaultPrograms = [
  { id: "machining-tech", cluster: "Advanced Manufacturing", name: "Machining Technology", status: "ready" },
  { id: "ag-sci", cluster: "Agriculture", name: "Agricultural Science", status: "ready" },
  { id: "hort-sci", cluster: "Agriculture", name: "Horticultural Science", status: "ready" },
  { id: "animation", cluster: "Arts, Entertainment & Design", name: "Animation & Game Design", status: "ready" },
  { id: "graphic-design", cluster: "Arts, Entertainment & Design", name: "Graphic Design", status: "ready" },
  { id: "video-audio", cluster: "Arts, Entertainment & Design", name: "Video & Audio Production", status: "ready" },
  { id: "facilities", cluster: "Construction", name: "Facilities Management", status: "ready" },
  { id: "hvac", cluster: "Construction", name: "HVAC", status: "ready" },
  { id: "welding", cluster: "Construction", name: "Welding", status: "ready" },
  { id: "masonry", cluster: "Construction", name: "Masonry", status: "ready" },
  { id: "plumbing", cluster: "Construction", name: "Plumbing", status: "ready" },
  { id: "cda-pre", cluster: "Education", name: "CDA – Preschool", status: "ready" },
  // --- Needs‑edits sample rows (short list for brevity) ---
  { id: "eng", cluster: "Advanced Manufacturing", name: "Engineering", status: "needs-edits", owner: "Scott" },
  { id: "programming", cluster: "Digital Technology", name: "Programming", status: "needs-edits", owner: "Ryan" },
  { id: "ml-ds", cluster: "Digital Technology", name: "Machine Learning & Data Science", status: "needs-edits", owner: "Will" },
];

/* ------------------------------------------------------------------
   MAIN COMPONENT                                                    */
export default function ProgramChecklistApp() {
  const [programs, setPrograms] = useState(() => {
    try {
      const stored = localStorage.getItem("program-data");
      return stored ? JSON.parse(stored) : defaultPrograms;
    } catch {
      return defaultPrograms;
    }
  });

  /* Persist state */
  useEffect(() => {
    localStorage.setItem("program-data", JSON.stringify(programs));
  }, [programs]);

  /* Utils */
  const updateProgram = (id, updates) =>
    setPrograms((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));

  /* Render helpers */
  const ProgramCard = (p) => (
    <Card key={p.id} className="mb-4">
      <CardContent className="p-4 flex flex-col gap-3">
        <div className="text-lg font-semibold">{p.name}</div>
        <div className="text-sm text-muted-foreground">Cluster: {p.cluster}</div>

        {p.status === "needs-edits" && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Owner:</span>
            <Input
              className="w-40"
              value={p.owner ?? ""}
              placeholder="Assign name…"
              onChange={(e) => updateProgram(p.id, { owner: e.target.value })}
            />
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 mt-3">
          {p.status === "needs-edits" && (
            <Button size="sm" onClick={() => updateProgram(p.id, { status: "ready" })}>
              Mark Ready
            </Button>
          )}

          {p.status === "ready" && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => updateProgram(p.id, { status: "needs-edits" })}
              >
                Needs Edits
              </Button>
              <Button size="sm" onClick={() => updateProgram(p.id, { status: "purgatory" })}>
                Move to Purgatory
              </Button>
            </>
          )}

          {p.status === "purgatory" && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => updateProgram(p.id, { status: "ready" })}
            >
              Return to Ready
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  /* Derived lists */
  const needsEdits = programs.filter((p) => p.status === "needs-edits");
  const ready = programs.filter((p) => p.status === "ready");
  const purgatory = programs.filter((p) => p.status === "purgatory");

  /* Render */
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Final Edits Checklist Dashboard</h1>

      <Tabs defaultValue="needs-edits" className="w-full">
        <TabsList>
          <TabsTrigger value="needs-edits">Needs Edits ({needsEdits.length})</TabsTrigger>
          <TabsTrigger value="ready">Ready ({ready.length})</TabsTrigger>
          <TabsTrigger value="purgatory">In Purgatory ({purgatory.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="needs-edits" className="mt-4">
          {needsEdits.length ? needsEdits.map(ProgramCard) : <p>🎉 Nothing left to edit!</p>}
        </TabsContent>

        <TabsContent value="ready" className="mt-4">
          {ready.length ? ready.map(ProgramCard) : <p>No programs are ready yet.</p>}
        </TabsContent>

        <TabsContent value="purgatory" className="mt-4">
          {purgatory.length ? purgatory.map(ProgramCard) : <p>🚚 Nothing parked in Purgatory.</p>}
        </TabsContent>
      </Tabs>
    </div>
  );
}
