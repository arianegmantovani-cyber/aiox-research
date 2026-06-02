"use client"

import { useState, useRef } from "react"
import { Upload, CheckCircle, AlertTriangle } from "lucide-react"

interface CsvImportProps {
  onImported: () => void
}

const REQUIRED_FIELDS = ["externalId", "module", "priority", "createdAt", "status"] as const
const OPTIONAL_FIELDS = ["resolvedAt", "assignedTo", "escalatedFromN1", "title"] as const

type ColumnMap = Record<string, string>

function parseCsvHeaders(content: string): string[] {
  const first = content.split(/\r?\n/)[0] ?? ""
  return first.split(",").map((h) => h.replace(/^"|"$/g, "").trim())
}

export function CsvImport({ onImported }: CsvImportProps) {
  const [step, setStep] = useState<"upload" | "map" | "done">("upload")
  const [headers, setHeaders] = useState<string[]>([])
  const [mapping, setMapping] = useState<ColumnMap>({})
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<{ imported: number; skipped: number; errors: string[] } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFile(f: File) {
    if (!f.name.endsWith(".csv")) {
      setError("Apenas arquivos CSV são aceitos.")
      return
    }
    setFile(f)
    setError(null)
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      const hdrs = parseCsvHeaders(content)
      setHeaders(hdrs)
      const autoMap: ColumnMap = {}
      for (const field of [...REQUIRED_FIELDS, ...OPTIONAL_FIELDS]) {
        const match = hdrs.find(
          (h) => h.toLowerCase() === field.toLowerCase() || h.toLowerCase().replace(/\s+/g, "_") === field.toLowerCase(),
        )
        if (match) autoMap[field] = match
      }
      setMapping(autoMap)
      setStep("map")
    }
    reader.readAsText(f, "utf-8")
  }

  async function doImport() {
    if (!file) return
    setLoading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("mapping", JSON.stringify(mapping))
      const res = await fetch("/api/sap/tickets/import", { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Erro ao importar.")
      setResult(data)
      setStep("done")
      onImported()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro desconhecido.")
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setStep("upload")
    setFile(null)
    setHeaders([])
    setMapping({})
    setResult(null)
    setError(null)
  }

  if (step === "done" && result) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--success)" }}>
          <CheckCircle size={18} />
          <span style={{ fontWeight: 600 }}>Importação concluída</span>
        </div>
        <div style={{ fontSize: "0.875rem", color: "var(--fg2)" }}>
          <strong style={{ color: "var(--lime)" }}>{result.imported}</strong> chamados importados,{" "}
          <strong>{result.skipped}</strong> duplicados ignorados.
        </div>
        {result.errors.length > 0 && (
          <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "var(--radius-sm)", padding: "0.75rem", fontSize: "0.75rem", color: "var(--error)", maxHeight: 120, overflowY: "auto" }}>
            {result.errors.map((e, i) => <div key={i}>{e}</div>)}
          </div>
        )}
        <button
          onClick={reset}
          style={{ alignSelf: "flex-start", padding: "0.4rem 0.875rem", background: "var(--surface-alt)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", fontSize: "0.8125rem", cursor: "pointer" }}
        >
          Importar outro CSV
        </button>
      </div>
    )
  }

  if (step === "map") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: "0.875rem", color: "var(--fg2)" }}>
          Arquivo: <strong style={{ color: "var(--cream)" }}>{file?.name}</strong> — mapeie as colunas:
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {REQUIRED_FIELDS.map((field) => (
            <label key={field} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--lime)" }}>
                {field} *
              </span>
              <select
                value={mapping[field] ?? ""}
                onChange={(e) => setMapping((m) => ({ ...m, [field]: e.target.value }))}
                style={{ background: "var(--surface-alt)", border: "1px solid var(--border-input)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", padding: "0.375rem 0.5rem", fontSize: "0.8125rem" }}
              >
                <option value="">— selecione —</option>
                {headers.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </label>
          ))}
          {OPTIONAL_FIELDS.map((field) => (
            <label key={field} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--fg-dim)" }}>
                {field}
              </span>
              <select
                value={mapping[field] ?? ""}
                onChange={(e) => setMapping((m) => ({ ...m, [field]: e.target.value }))}
                style={{ background: "var(--surface-alt)", border: "1px solid var(--border-input)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", padding: "0.375rem 0.5rem", fontSize: "0.8125rem" }}
              >
                <option value="">— selecione —</option>
                {headers.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </label>
          ))}
        </div>
        {error && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--error)", fontSize: "0.8125rem" }}>
            <AlertTriangle size={14} />
            {error}
          </div>
        )}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={doImport}
            disabled={loading || REQUIRED_FIELDS.some((f) => !mapping[f])}
            style={{
              padding: "0.5rem 1.25rem",
              background: "var(--lime)",
              color: "var(--dark)",
              border: "none",
              borderRadius: "var(--radius-sm)",
              fontWeight: 700,
              fontSize: "0.8125rem",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Importando..." : "Importar"}
          </button>
          <button
            onClick={reset}
            style={{ padding: "0.5rem 0.875rem", background: "transparent", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--fg2)", fontSize: "0.8125rem", cursor: "pointer" }}
          >
            Cancelar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const f = e.dataTransfer.files[0]
          if (f) handleFile(f)
        }}
        style={{
          border: "2px dashed var(--border-strong)",
          borderRadius: "var(--radius-md)",
          padding: "2rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          cursor: "pointer",
          transition: "border-color 0.2s",
        }}
      >
        <Upload size={28} style={{ color: "var(--fg-dim)" }} />
        <div style={{ fontSize: "0.875rem", color: "var(--fg2)" }}>
          Arraste um CSV aqui ou <span style={{ color: "var(--lime)", textDecoration: "underline" }}>clique para selecionar</span>
        </div>
        <div style={{ fontSize: "0.75rem", color: "var(--fg-dim)", fontFamily: "var(--font-mono)" }}>
          Exportado do seu sistema de tickets (ServiceNow, Jira, Remedy…)
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        style={{ display: "none" }}
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) handleFile(f)
        }}
      />
      {error && (
        <div style={{ marginTop: 8, color: "var(--error)", fontSize: "0.8125rem", display: "flex", alignItems: "center", gap: 6 }}>
          <AlertTriangle size={14} />
          {error}
        </div>
      )}
    </div>
  )
}
