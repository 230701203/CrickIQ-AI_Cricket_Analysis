import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Gauge, Download, FileSpreadsheet, FileText, Printer, CheckCircle2, Trophy, Users, Activity } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { teamsQuery, playersQuery, tournamentsQuery, venuesQuery } from "@/lib/data";
import { impactScore } from "@/lib/engine";
import { statsFor, fmt, type Player, type Team } from "@/lib/cricket";
import type { Tournament, Venue } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/reports")({
  head: () => ({
    meta: [
      { title: "Reports & Exports — CrickIQ" },
      { name: "description", content: "Generate and export player records, tournament standings, and match briefings." },
    ],
  }),
  component: ReportsPage,
});

import { AVAILABLE_CSV_DATASETS } from "@/lib/csv-loader";

type ReportType = "players" | "tournaments" | "venues" | "datasets";

function ReportsPage() {
  const { data: teams = [] } = useQuery(teamsQuery);
  const { data: players = [] } = useQuery(playersQuery);
  const { data: tournaments = [] } = useQuery(tournamentsQuery);
  const { data: venues = [] } = useQuery(venuesQuery);

  const [reportType, setReportType] = useState<ReportType>("players");
  const [selectedTeam, setSelectedTeam] = useState<string>("all");
  const [activeCsvContent, setActiveCsvContent] = useState<string>("");
  const [activeCsvName, setActiveCsvName] = useState<string>("");

  async function previewCsvFile(dataset: (typeof AVAILABLE_CSV_DATASETS)[0]) {
    try {
      const res = await fetch(dataset.path);
      const text = await res.text();
      setActiveCsvContent(text);
      setActiveCsvName(dataset.fileName);
    } catch {
      toast.error(`Could not preview ${dataset.fileName}`);
    }
  }

  const filteredPlayers = useMemo(() => {
    return (players as Player[]).filter((p) => selectedTeam === "all" || p.team_id === selectedTeam);
  }, [players, selectedTeam]);

  function exportCSV() {
    let headers: string[] = [];
    let rows: string[][] = [];

    if (reportType === "players") {
      headers = ["Full Name", "Country", "Role", "Batting Style", "Bowling Style", "Matches", "Runs", "SR", "Avg", "Wickets", "Econ", "Impact"];
      rows = filteredPlayers.map((p) => {
        const s = statsFor(p);
        const imp = impactScore(p);
        return [
          `"${p.full_name}"`,
          `"${p.country}"`,
          `"${p.role}"`,
          `"${p.batting_style}"`,
          `"${p.bowling_style || "-"}"`,
          String(s?.matches || 0),
          String(s?.runs || 0),
          fmt(s?.strike_rate, 1),
          fmt(s?.batting_avg, 1),
          String(s?.wickets || 0),
          fmt(s?.economy),
          imp.total.toFixed(1),
        ];
      });
    } else if (reportType === "venues") {
      headers = ["Venue Name", "City", "Country", "Avg 1st Innings", "Pace Factor", "Spin Factor", "Notes"];
      rows = (venues as Venue[]).map((v) => [
        `"${v.name}"`,
        `"${v.city}"`,
        `"${v.country}"`,
        String(v.avg_first_innings),
        String(v.pace_factor),
        String(v.spin_factor),
        `"${v.notes}"`,
      ]);
    } else {
      headers = ["Tournament", "Format", "Status", "Start Date", "End Date"];
      rows = (tournaments as Tournament[]).map((t) => [
        `"${t.name}"`,
        `"${t.format}"`,
        `"${t.status}"`,
        `"${t.start_date}"`,
        `"${t.end_date}"`,
      ]);
    }

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CrickIQ_${reportType}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${reportType} report as CSV!`);
  }

  function exportJSON() {
    let dataToExport: any = filteredPlayers;
    if (reportType === "venues") dataToExport = venues;
    if (reportType === "tournaments") dataToExport = tournaments;

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataToExport, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `CrickIQ_${reportType}_report.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success(`Exported ${reportType} as JSON!`);
  }

  function printReport() {
    window.print();
  }

  return (
    <AppShell
      title="Reports & Data Export"
      subtitle="Generate, preview, and download custom statistics reports in CSV, JSON, or printable format."
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={printReport}>
            <Printer className="size-4 mr-1" /> Print Report
          </Button>
          <Button variant="outline" size="sm" onClick={exportJSON}>
            <FileText className="size-4 mr-1" /> JSON
          </Button>
          <Button size="sm" onClick={exportCSV}>
            <Download className="size-4 mr-1" /> Export CSV
          </Button>
        </div>
      }
    >
      {/* Report Type Selector Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { type: "players" as const, title: "Player Statistics Sheet", desc: "Batting, bowling, and impact scores for all squads", icon: Users },
          { type: "tournaments" as const, title: "Tournament Standings", desc: "Competition tables, fixtures, and points", icon: Trophy },
          { type: "venues" as const, title: "Venue & Pitch Intelligence", desc: "Par totals and pace/spin bias profiles", icon: Activity },
          { type: "datasets" as const, title: "CSV Data Repository", desc: "Inspect and download raw .csv datasets powering the app", icon: FileSpreadsheet },
        ].map((r) => (
          <button
            key={r.type}
            onClick={() => setReportType(r.type)}
            className={`panel p-5 text-left transition-all ${
              reportType === r.type
                ? "border-primary bg-primary/5 ring-1 ring-primary shadow-sm"
                : "hover:border-primary/50"
            }`}
          >
            <r.icon className={`size-5 ${reportType === r.type ? "text-primary" : "text-muted-foreground"}`} />
            <h3 className="mt-3 font-semibold text-sm">{r.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{r.desc}</p>
          </button>
        ))}
      </div>

      {/* Report Preview Panel */}
      <div className="mt-6 panel p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">
          <div>
            <h3 className="font-display text-lg font-bold capitalize">
              {reportType === "datasets" ? "Integrated CSV Datasets" : `Live Preview: ${reportType} Report`}
            </h3>
            <p className="text-xs text-muted-foreground">
              {reportType === "datasets"
                ? "These standalone CSV files are loaded in real-time by the data layer and feed all statistical models."
                : "Review table before downloading or printing."}
            </p>
          </div>

          {reportType === "players" && (
            <div className="flex items-center gap-2">
              <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                <SelectTrigger className="h-8 text-xs w-36">
                  <SelectValue placeholder="All Teams" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Teams</SelectItem>
                  {(teams as Team[]).map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.flag} {t.short_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Dynamic Table / Dataset Preview */}
        <div className="overflow-x-auto">
          {reportType === "datasets" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {AVAILABLE_CSV_DATASETS.map((ds) => (
                  <div key={ds.fileName} className="rounded-xl border border-border/70 bg-card p-4 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="font-mono text-[10px] text-primary bg-primary/10 border-primary/20">
                          {ds.fileName}
                        </Badge>
                        <span className="text-[11px] text-muted-foreground font-semibold">{ds.recordType}</span>
                      </div>
                      <h4 className="mt-2 text-sm font-semibold">{ds.title}</h4>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{ds.description}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-border/40">
                      <Button
                        size="sm"
                        variant={activeCsvName === ds.fileName ? "default" : "outline"}
                        className="flex-1 text-xs h-7"
                        onClick={() => previewCsvFile(ds)}
                      >
                        Preview File
                      </Button>
                      <a href={ds.path} download={ds.fileName}>
                        <Button size="sm" variant="ghost" className="text-xs h-7 px-2" title="Download raw CSV">
                          <Download className="size-3.5" />
                        </Button>
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {activeCsvContent && (
                <div className="mt-6 rounded-xl border border-border/80 bg-muted/40 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-primary">
                      Viewing Raw Dataset: <code className="text-foreground">{activeCsvName}</code>
                    </span>
                    <Button size="sm" variant="ghost" className="h-6 text-[11px]" onClick={() => setActiveCsvContent("")}>
                      Close
                    </Button>
                  </div>
                  <pre className="p-3 rounded-lg bg-background border text-[11px] font-mono overflow-x-auto max-h-96 leading-relaxed">
                    {activeCsvContent}
                  </pre>
                </div>
              )}
            </div>
          )}

          {reportType === "players" && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Player</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Bat / Bowl Style</TableHead>
                  <TableHead className="text-right">Mat</TableHead>
                  <TableHead className="text-right">Runs</TableHead>
                  <TableHead className="text-right">SR</TableHead>
                  <TableHead className="text-right">Avg</TableHead>
                  <TableHead className="text-right">Wkts</TableHead>
                  <TableHead className="text-right">Econ</TableHead>
                  <TableHead className="text-right">Impact</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPlayers.slice(0, 15).map((p) => {
                  const s = statsFor(p);
                  const imp = impactScore(p);
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="font-semibold text-xs">
                        {p.full_name} ({p.country})
                      </TableCell>
                      <TableCell className="capitalize text-xs">{p.role}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {p.batting_style}
                        {p.bowling_style ? ` · ${p.bowling_style}` : ""}
                      </TableCell>
                      <TableCell className="text-right text-xs">{s?.matches || 0}</TableCell>
                      <TableCell className="text-right font-bold text-xs">{s?.runs || 0}</TableCell>
                      <TableCell className="text-right text-xs font-mono">{fmt(s?.strike_rate, 1)}</TableCell>
                      <TableCell className="text-right text-xs font-mono">{fmt(s?.batting_avg, 1)}</TableCell>
                      <TableCell className="text-right text-xs font-bold text-destructive">{s?.wickets || 0}</TableCell>
                      <TableCell className="text-right text-xs font-mono">{fmt(s?.economy)}</TableCell>
                      <TableCell className="text-right font-bold text-xs text-primary">★ {imp.total.toFixed(1)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}

          {reportType === "venues" && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Venue Name</TableHead>
                  <TableHead>City & Country</TableHead>
                  <TableHead className="text-right">Avg 1st Innings</TableHead>
                  <TableHead className="text-right">Pace Bias</TableHead>
                  <TableHead className="text-right">Spin Bias</TableHead>
                  <TableHead>Characteristics</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(venues as Venue[]).map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="font-semibold text-xs">{v.name}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{v.city}, {v.country}</TableCell>
                    <TableCell className="text-right font-mono font-bold text-xs">{v.avg_first_innings} runs</TableCell>
                    <TableCell className="text-right font-mono text-xs">{v.pace_factor}x</TableCell>
                    <TableCell className="text-right font-mono text-xs">{v.spin_factor}x</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{v.notes}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {reportType === "tournaments" && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tournament Name</TableHead>
                  <TableHead>Format</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead className="text-right">Teams</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(tournaments as Tournament[]).map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-semibold text-xs">{t.name}</TableCell>
                    <TableCell className="text-xs">{t.format}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] capitalize">{t.status}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{t.start_date || "Current"} to {t.end_date || "Ongoing"}</TableCell>
                    <TableCell className="text-right font-bold text-xs">{t.tournament_teams?.length || 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </AppShell>
  );
}
