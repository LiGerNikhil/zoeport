"use client"

import { useState, useEffect, useCallback } from "react"
import {
  FileText,
  CheckCircle2,
  Upload,
  ExternalLink,
  XCircle,
  Clock,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface RetailerData {
  documents: {
    gstCertificate?: string
    panCard?: string
    aadhaarCard?: string
    shopLicense?: string
    cancelledCheque?: string
    profilePhoto?: string
  }
}

const DOCUMENTS = [
  { key: "gstCertificate" as const, label: "GST Certificate" },
  { key: "panCard" as const, label: "PAN Card" },
  { key: "aadhaarCard" as const, label: "Aadhaar Card" },
  { key: "shopLicense" as const, label: "Shop License" },
  { key: "cancelledCheque" as const, label: "Cancelled Cheque" },
  { key: "profilePhoto" as const, label: "Profile Photo" },
]

type DocStatus = "uploaded" | "not_uploaded"

function getStatus(url?: string): DocStatus {
  return url ? "uploaded" : "not_uploaded"
}

export function RetailerDocuments() {
  const [data, setData] = useState<RetailerData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [uploadingKey, setUploadingKey] = useState<string | null>(null)
  const [urlInputs, setUrlInputs] = useState<Record<string, string>>({})

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/retailer/documents")
      if (!res.ok) throw new Error("Failed to fetch documents")
      setData(await res.json())
    } catch {
      setError("Failed to load documents")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleUpload = async (key: string) => {
    const url = urlInputs[key]?.trim()
    if (!url) return

    setUploadingKey(key)
    try {
      const res = await fetch("/api/retailer/documents", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, url }),
      })
      if (!res.ok) throw new Error("Failed to update document")
      setUrlInputs((prev) => ({ ...prev, [key]: "" }))
      await fetchData()
    } catch {
      setError("Failed to save document URL")
    } finally {
      setUploadingKey(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse max-w-3xl">
        <div className="h-8 w-48 rounded-lg bg-muted" />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-muted" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-3xl">
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <button type="button" onClick={fetchData} className="mt-3 text-sm font-medium text-primary hover:underline">
            Retry
          </button>
        </div>
      </div>
    )
  }

  const docs = data?.documents || {}

  const uploadedCount = DOCUMENTS.filter((d) => docs[d.key]).length

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-lg font-bold">Documents</h1>
        <p className="text-sm text-muted-foreground">
          Upload and manage your verification documents ({uploadedCount}/{DOCUMENTS.length} uploaded)
        </p>
      </div>

      <div className="grid gap-3">
        {DOCUMENTS.map((doc) => {
          const url = docs[doc.key]
          const status = getStatus(url)
          const isUploading = uploadingKey === doc.key

          return (
            <div
              key={doc.key}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg shrink-0",
                      status === "uploaded"
                        ? "bg-green-100 dark:bg-green-900/30"
                        : "bg-muted",
                    )}
                  >
                    <FileText
                      className={cn(
                        "size-4",
                        status === "uploaded"
                          ? "text-green-600 dark:text-green-400"
                          : "text-muted-foreground",
                      )}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{doc.label}</p>
                    {status === "uploaded" ? (
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <CheckCircle2 className="size-3 text-green-600 dark:text-green-400" />
                        <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                          Uploaded
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <XCircle className="size-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          Not Uploaded
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {url && (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    View
                    <ExternalLink className="size-3" />
                  </a>
                )}
              </div>

              <div className="mt-3 flex gap-2">
                <Input
                  type="url"
                  placeholder="Paste document URL"
                  value={urlInputs[doc.key] || ""}
                  onChange={(e) =>
                    setUrlInputs((prev) => ({ ...prev, [doc.key]: e.target.value }))
                  }
                  className="h-8 text-xs"
                  disabled={isUploading}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleUpload(doc.key)}
                  disabled={isUploading || !urlInputs[doc.key]?.trim()}
                  className="shrink-0"
                >
                  {isUploading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Upload className="size-3.5" />
                  )}
                  {isUploading ? "Saving..." : "Upload"}
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        Paste a public URL for each document. Documents will be reviewed by the admin team.
      </p>
    </div>
  )
}
