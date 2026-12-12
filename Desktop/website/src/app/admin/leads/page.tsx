"use client";

import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { LeadStatus } from "@/types";
import { LOCATION_FILTERS, SOURCE_LABELS, isQaLead } from "@/lib/admin-leads";
import {
  Search,
  Phone,
  MessageCircle,
  User,
  X,
  ArrowRight,
  MapPin,
  Wallet,
  MessageSquare,
  Trash2,
  Download,
} from "lucide-react";

interface DbLead {
  id: string;
  name: string;
  phone: string;
  email: string;
  locationPreference: string;
  budgetRange: string;
  message: string;
  leadStatus: string;
  feedback: string;
  intendedUse?: string;
  timeline?: string;
  landArea?: string;
  propertyName?: string;
  visitDate?: string;
  source?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  createdAt: string;
  updatedAt: string;
}

const ALL_STATUSES: LeadStatus[] = [
  "new", "contacted", "interested", "site_visit_planned",
  "site_visit_done", "negotiation", "closed", "lost",
];

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  new: { label: "New", color: "text-[#2D7A4F]", bg: "bg-[#2D7A4F]/10" },
  contacted: { label: "Contacted", color: "text-[#0D2F5B]", bg: "bg-[#0D2F5B]/10" },
  interested: { label: "Interested", color: "text-[#B86A3C]", bg: "bg-[#B86A3C]/10" },
  site_visit_planned: { label: "Visit Planned", color: "text-purple-600", bg: "bg-purple-100" },
  site_visit_done: { label: "Visit Done", color: "text-blue-600", bg: "bg-blue-100" },
  negotiation: { label: "Negotiation", color: "text-yellow-700", bg: "bg-yellow-100" },
  closed: { label: "Closed ✓", color: "text-[#2D7A4F]", bg: "bg-[#2D7A4F]/20" },
  lost: { label: "Lost", color: "text-red-500", bg: "bg-red-100" },
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<DbLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("");
  const [selectedLead, setSelectedLead] = useState<DbLead | null>(null);
  const [feedbackDraft, setFeedbackDraft] = useState("");
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetch("/api/leads")
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setLeads(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Back to page 1 whenever the filters change.
  useEffect(() => { setPage(1); }, [search, statusFilter, locationFilter]);

  useEffect(() => {
    setFeedbackDraft(selectedLead?.feedback ?? "");
  }, [selectedLead?.id]);

  function deleteLead(id: string) {
    if (!confirm("Delete this lead? This cannot be undone.")) return;
    fetch(`/api/leads/${id}`, { method: "DELETE" })
      .then(() => {
        setLeads((prev) => prev.filter((l) => l.id !== id));
        if (selectedLead?.id === id) setSelectedLead(null);
      })
      .catch(() => {});
  }

  function updateLeadStatus(id: string, newStatus: string) {
    fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadStatus: newStatus }),
    })
      .then((r) => r.json())
      .then((updated) => {
        setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, leadStatus: updated.leadStatus } : l)));
        if (selectedLead?.id === id) setSelectedLead((prev) => prev ? { ...prev, leadStatus: updated.leadStatus } : prev);
      })
      .catch(() => {});
  }

  function saveFeedback(id: string) {
    setSavingFeedback(true);
    fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ feedback: feedbackDraft }),
    })
      .then((r) => r.json())
      .then((updated) => {
        setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, feedback: updated.feedback } : l)));
        setSelectedLead((prev) => (prev && prev.id === id ? { ...prev, feedback: updated.feedback } : prev));
      })
      .catch(() => {})
      .finally(() => setSavingFeedback(false));
  }

  async function downloadExcel(rows: DbLead[]) {
    setExporting(true);
    try {
      // Loaded on demand so the spreadsheet library stays out of the page bundle.
      const { default: ExcelJS } = await import("exceljs");
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("Leads");
      ws.columns = [
        { header: "Date", key: "createdAt", width: 18, style: { numFmt: "dd-mmm-yyyy hh:mm" } },
        { header: "Name", key: "name", width: 24 },
        { header: "Phone", key: "phone", width: 16 },
        { header: "Email", key: "email", width: 28 },
        { header: "Location Preference", key: "locationPreference", width: 22 },
        { header: "Budget", key: "budgetRange", width: 16 },
        { header: "Status", key: "status", width: 16 },
        { header: "Message", key: "message", width: 50 },
        { header: "Call Notes / Feedback", key: "feedback", width: 50 },
        { header: "Intended Use", key: "intendedUse", width: 24 },
        { header: "Timeline", key: "timeline", width: 16 },
        { header: "Land Area", key: "landArea", width: 16 },
        { header: "Property", key: "propertyName", width: 36 },
        { header: "Visit Date", key: "visitDate", width: 14 },
        { header: "Source", key: "source", width: 18 },
        { header: "UTM Source", key: "utmSource", width: 14 },
        { header: "UTM Medium", key: "utmMedium", width: 14 },
        { header: "UTM Campaign", key: "utmCampaign", width: 22 },
        { header: "UTM Term", key: "utmTerm", width: 22 },
        { header: "GCLID", key: "gclid", width: 30 },
      ];
      for (const l of rows) {
        ws.addRow({
          ...l,
          createdAt: new Date(l.createdAt),
          status: STATUS_CONFIG[l.leadStatus]?.label ?? l.leadStatus,
        });
      }
      ws.getRow(1).font = { bold: true };
      ws.views = [{ state: "frozen", ySplit: 1 }];
      ws.autoFilter = { from: "A1", to: "T1" };
      ws.getColumn("message").alignment = { wrapText: true, vertical: "top" };
      ws.getColumn("feedback").alignment = { wrapText: true, vertical: "top" };

      const buf = await wb.xlsx.writeBuffer();
      const url = URL.createObjectURL(
        new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `plotzify-leads-${new Date().toISOString().slice(0, 10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  const filtered = leads.filter((l) => {
    const matchSearch =
      !search ||
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.phone.includes(search) ||
      l.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || l.leadStatus === statusFilter;
    const locFilter = LOCATION_FILTERS.find((f) => f.value === locationFilter);
    const matchLocation = !locFilter || locFilter.match.test(`${l.locationPreference} ${l.propertyName ?? ""}`);
    return matchSearch && matchStatus && matchLocation;
  });

  const PAGE_SIZE = 30;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageLeads = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const firstShown = filtered.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const lastShown = Math.min(currentPage * PAGE_SIZE, filtered.length);
  const goToPage = (n: number) => {
    setPage(Math.min(Math.max(1, n), pageCount));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <AdminLayout currentPath="/admin/leads">
      <div className="flex h-full">
        <div className="flex-1 min-w-0">
          <div className="p-6 space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-[#0D2F5B] text-2xl font-bold">Leads & CRM</h1>
                <p className="text-[#6B7B94] text-sm">
                  {filtered.length} leads · {leads.filter((l) => l.leadStatus === "new").length} new
                </p>
              </div>
              <button
                onClick={() => downloadExcel(filtered)}
                disabled={exporting || filtered.length === 0}
                className="flex items-center gap-2 bg-[#0D2F5B] text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-[#0D2F5B]/90 transition-colors disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                {exporting ? "Preparing…" : `Download Excel (${filtered.length})`}
              </button>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-[#E2DDD6] p-4">
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-48">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7B94]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name, phone, email..."
                    className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2DDD6] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0D2F5B]"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="text-sm border border-[#E2DDD6] rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#0D2F5B] text-[#162338]"
                >
                  <option value="all">All Status</option>
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                  ))}
                </select>
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="text-sm border border-[#E2DDD6] rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#0D2F5B] text-[#162338]"
                >
                  <option value="">All Locations</option>
                  {LOCATION_FILTERS.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
                {(search || statusFilter !== "all" || locationFilter) && (
                  <button
                    onClick={() => { setSearch(""); setStatusFilter("all"); setLocationFilter(""); }}
                    className="flex items-center gap-1.5 text-xs text-[#B86A3C] border border-[#B86A3C]/20 px-3 py-2 rounded-lg hover:bg-[#B86A3C]/5 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Clear
                  </button>
                )}
              </div>

              {/* Status Pills */}
              <div className="flex gap-2 mt-3 overflow-x-auto">
                <button
                  onClick={() => setStatusFilter("all")}
                  className={`flex-shrink-0 text-xs font-semibold px-3 py-1 rounded-full transition-colors ${statusFilter === "all" ? "bg-[#0D2F5B] text-white" : "bg-[#F7F3ED] text-[#6B7B94] hover:bg-[#E2DDD6]"}`}
                >
                  All ({leads.length})
                </button>
                {ALL_STATUSES.map((s) => {
                  const count = leads.filter((l) => l.leadStatus === s).length;
                  if (count === 0) return null;
                  const cfg = STATUS_CONFIG[s];
                  return (
                    <button
                      key={s}
                      onClick={() => setStatusFilter(s)}
                      className={`flex-shrink-0 text-xs font-semibold px-3 py-1 rounded-full transition-colors ${statusFilter === s ? `${cfg.bg} ${cfg.color}` : "bg-[#F7F3ED] text-[#6B7B94] hover:bg-[#E2DDD6]"}`}
                    >
                      {cfg.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Leads Table */}
            <div className="bg-white rounded-2xl border border-[#E2DDD6] overflow-hidden">
              {loading ? (
                <div className="text-center py-16 text-[#6B7B94] text-sm">Loading leads...</div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                  <User className="w-10 h-10 text-[#E2DDD6] mx-auto mb-3" />
                  <p className="text-[#6B7B94] font-medium">No leads yet</p>
                  <p className="text-[#6B7B94] text-sm mt-1">Enquiries submitted on the website will appear here.</p>
                </div>
              ) : (
                <>
                  <div className="hidden md:grid grid-cols-[1fr_140px_120px_120px_130px] gap-4 px-5 py-3 bg-[#F7F3ED] border-b border-[#E2DDD6] text-xs font-semibold text-[#6B7B94] uppercase tracking-wider">
                    <div>Lead</div>
                    <div>Location / Budget</div>
                    <div>Status</div>
                    <div>Date</div>
                    <div>Actions</div>
                  </div>
                  <div className="divide-y divide-[#F7F3ED]">
                    {pageLeads.map((lead) => {
                      const cfg = STATUS_CONFIG[lead.leadStatus] ?? STATUS_CONFIG.new;
                      return (
                        <div key={lead.id} className="px-4 md:px-5 py-4 hover:bg-[#F7F3ED]/50 transition-colors">
                          <div className="md:grid md:grid-cols-[1fr_140px_120px_120px_130px] md:gap-4 md:items-center">
                            <div className="flex items-center gap-3 mb-3 md:mb-0">
                              <div className="w-9 h-9 bg-[#0D2F5B] rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                {lead.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div className="text-[#162338] text-sm font-semibold">
                                  {lead.name}
                                  {isQaLead(lead) && <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-yellow-100 text-yellow-700 align-middle">QA</span>}
                                </div>
                                <div className="text-[#6B7B94] text-xs">{lead.phone}</div>
                                {lead.email && <div className="text-[#6B7B94] text-xs">{lead.email}</div>}
                              </div>
                            </div>
                            <div className="hidden md:block">
                              <div className="text-[#162338] text-xs font-medium">{lead.locationPreference || "—"}</div>
                              <div className="text-[#6B7B94] text-xs">{lead.budgetRange || "—"}</div>
                              {lead.propertyName && <div className="text-[#6B7B94] text-xs truncate max-w-[220px]" title={lead.propertyName}>{lead.propertyName}</div>}
                            </div>
                            <div className="hidden md:block">
                              <span className={`text-xs px-2 py-1 rounded-full font-semibold ${cfg.bg} ${cfg.color}`}>
                                {cfg.label}
                              </span>
                            </div>
                            <div className="hidden md:block text-[#6B7B94] text-xs">
                              {new Date(lead.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <a href={`tel:${lead.phone}`} className="p-1.5 rounded-lg border border-[#E2DDD6] text-[#6B7B94] hover:text-[#0D2F5B] hover:border-[#0D2F5B] transition-colors" title="Call">
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                              <a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`} className="p-1.5 rounded-lg border border-[#E2DDD6] text-[#6B7B94] hover:text-[#25D366] hover:border-[#25D366] transition-colors" title="WhatsApp">
                                <MessageCircle className="w-3.5 h-3.5" />
                              </a>
                              <button onClick={() => setSelectedLead(lead)} className="p-1.5 rounded-lg border border-[#E2DDD6] text-[#6B7B94] hover:text-[#B86A3C] hover:border-[#B86A3C] transition-colors" title="View details">
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => deleteLead(lead.id)} className="p-1.5 rounded-lg border border-[#E2DDD6] text-[#6B7B94] hover:text-red-500 hover:border-red-300 transition-colors" title="Delete lead">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {pageCount > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-[#E2DDD6] bg-[#F7F3ED]/50">
                      <span className="text-xs text-[#6B7B94]">
                        Showing {firstShown}–{lastShown} of {filtered.length}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => goToPage(currentPage - 1)}
                          disabled={currentPage === 1}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E2DDD6] bg-white text-[#0D2F5B] disabled:opacity-40"
                        >
                          ← Prev
                        </button>
                        {Array.from({ length: pageCount }, (_, i) => i + 1)
                          .filter((n) => n === 1 || n === pageCount || Math.abs(n - currentPage) <= 1)
                          .map((n, i, arr) => (
                            <span key={n} className="flex items-center gap-1">
                              {i > 0 && n - arr[i - 1] > 1 && <span className="text-xs text-[#6B7B94] px-1">…</span>}
                              <button
                                onClick={() => goToPage(n)}
                                className={`min-w-8 px-2.5 py-1.5 text-xs font-semibold rounded-lg border ${
                                  n === currentPage
                                    ? "bg-[#0D2F5B] border-[#0D2F5B] text-white"
                                    : "bg-white border-[#E2DDD6] text-[#0D2F5B] hover:bg-[#F7F3ED]"
                                }`}
                              >
                                {n}
                              </button>
                            </span>
                          ))}
                        <button
                          onClick={() => goToPage(currentPage + 1)}
                          disabled={currentPage === pageCount}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E2DDD6] bg-white text-[#0D2F5B] disabled:opacity-40"
                        >
                          Next →
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Detail Panel */}
        {selectedLead && (
          <div className="fixed inset-y-0 right-0 w-full md:w-[420px] bg-white border-l border-[#E2DDD6] z-40 flex flex-col shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-[#E2DDD6] sticky top-0 bg-white z-10">
              <h3 className="text-[#0D2F5B] font-bold">Lead Detail</h3>
              <button onClick={() => setSelectedLead(null)} className="p-2 rounded-lg hover:bg-[#F7F3ED] transition-colors">
                <X className="w-4 h-4 text-[#6B7B94]" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Identity */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#0D2F5B] rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                  {selectedLead.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h4 className="text-[#0D2F5B] font-bold text-lg">{selectedLead.name}</h4>
                  <a href={`tel:${selectedLead.phone}`} className="text-[#6B7B94] text-sm hover:text-[#0D2F5B]">{selectedLead.phone}</a>
                  {selectedLead.email && <div className="text-[#6B7B94] text-xs">{selectedLead.email}</div>}
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold flex-shrink-0 ${(STATUS_CONFIG[selectedLead.leadStatus] ?? STATUS_CONFIG.new).bg} ${(STATUS_CONFIG[selectedLead.leadStatus] ?? STATUS_CONFIG.new).color}`}>
                  {(STATUS_CONFIG[selectedLead.leadStatus] ?? STATUS_CONFIG.new).label}
                </span>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-3">
                {selectedLead.locationPreference && (
                  <div className="bg-[#F7F3ED] rounded-lg p-3">
                    <div className="flex items-center gap-1 text-[#6B7B94] text-xs mb-0.5"><MapPin className="w-3 h-3" /> Location</div>
                    <div className="text-[#162338] text-sm font-medium">{selectedLead.locationPreference}</div>
                  </div>
                )}
                {selectedLead.budgetRange && (
                  <div className="bg-[#F7F3ED] rounded-lg p-3">
                    <div className="flex items-center gap-1 text-[#6B7B94] text-xs mb-0.5"><Wallet className="w-3 h-3" /> Budget</div>
                    <div className="text-[#162338] text-sm font-medium">{selectedLead.budgetRange}</div>
                  </div>
                )}
                {(
                  [
                    ["Intended use", selectedLead.intendedUse],
                    ["Timeline", selectedLead.timeline],
                    ["Land area", selectedLead.landArea],
                    ["Property", selectedLead.propertyName],
                    ["Preferred visit date", selectedLead.visitDate],
                    ["Source", [SOURCE_LABELS[selectedLead.source ?? ""] ?? selectedLead.source, selectedLead.utmSource, selectedLead.utmMedium, selectedLead.utmCampaign].filter(Boolean).join(" / ")],
                    ["Google click ID", selectedLead.gclid || selectedLead.gbraid || selectedLead.wbraid],
                  ] as const
                ).map(([label, value]) =>
                  value ? (
                    <div key={label} className="bg-[#F7F3ED] rounded-lg p-3 min-w-0">
                      <div className="text-[#6B7B94] text-xs mb-0.5">{label}</div>
                      <div className="text-[#162338] text-sm font-medium break-all">{value}</div>
                    </div>
                  ) : null
                )}
              </div>

              {/* Message */}
              {selectedLead.message && (
                <div className="bg-[#F7F3ED] rounded-xl p-4">
                  <div className="flex items-center gap-1 text-[#6B7B94] text-xs font-medium mb-2"><MessageSquare className="w-3 h-3" /> Message</div>
                  <p className="text-[#162338] text-sm">{selectedLead.message}</p>
                </div>
              )}

              {/* Update Status */}
              <div>
                <label className="block text-[#6B7B94] text-xs font-medium mb-2">Update Status</label>
                <select
                  value={selectedLead.leadStatus}
                  onChange={(e) => updateLeadStatus(selectedLead.id, e.target.value)}
                  className="w-full text-sm border border-[#E2DDD6] rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-[#0D2F5B]"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                  ))}
                </select>
              </div>

              {/* Call Feedback / Notes */}
              <div>
                <label className="block text-[#6B7B94] text-xs font-medium mb-2">Feedback / Call Notes</label>
                <textarea
                  value={feedbackDraft}
                  onChange={(e) => setFeedbackDraft(e.target.value)}
                  rows={4}
                  placeholder="What did you discuss with this lead?"
                  className="w-full text-sm border border-[#E2DDD6] rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-[#0D2F5B] resize-none"
                />
                <button
                  onClick={() => saveFeedback(selectedLead.id)}
                  disabled={savingFeedback || feedbackDraft === selectedLead.feedback}
                  className="mt-2 w-full bg-[#B86A3C] text-white text-sm font-semibold py-2 rounded-lg disabled:opacity-50 transition-colors"
                >
                  {savingFeedback ? "Saving..." : "Save Feedback"}
                </button>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-2">
                <a href={`tel:${selectedLead.phone}`} className="flex items-center justify-center gap-2 bg-[#0D2F5B] text-white text-sm font-semibold py-2.5 rounded-xl">
                  <Phone className="w-4 h-4" /> Call
                </a>
                <a href={`https://wa.me/${selectedLead.phone.replace(/[^0-9]/g, "")}`} className="flex items-center justify-center gap-2 bg-[#25D366] text-white text-sm font-semibold py-2.5 rounded-xl">
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </a>
              </div>

              <div className="text-[#6B7B94] text-xs text-center">
                Received on {new Date(selectedLead.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </div>

              <button
                onClick={() => deleteLead(selectedLead.id)}
                className="w-full flex items-center justify-center gap-2 border border-red-200 text-red-500 text-sm font-semibold py-2.5 rounded-xl hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Delete Lead
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
