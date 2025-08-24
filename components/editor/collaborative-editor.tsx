"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ExecutionPanel } from "./execution-panel"
import type { Document, Profile, UserRole } from "@/lib/types/database"
import { SUPPORTED_LANGUAGES } from "@/lib/execution/languages"
import { Save } from "lucide-react"

interface CollaborativeEditorProps {
  roomId: string
  documents: Document[]
  currentUser: Profile
  userRole: UserRole
}

export function CollaborativeEditor({ roomId, documents, currentUser, userRole }: CollaborativeEditorProps) {
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(documents[0] || null)
  const [content, setContent] = useState(selectedDocument?.content || "")
  const [isExecuting, setIsExecuting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const canEdit = userRole === "owner" || userRole === "editor"

  useEffect(() => {
    if (selectedDocument) {
      setContent(selectedDocument.content)
    }
  }, [selectedDocument])

  const handleSave = async () => {
    if (!selectedDocument || !canEdit) return

    setIsSaving(true)
    try {
      const response = await fetch(`/api/documents/${selectedDocument.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      })

      if (!response.ok) throw new Error("Failed to save")

      // Update the document in state
      setSelectedDocument((prev) => (prev ? { ...prev, content } : null))
    } catch (error) {
      console.error("Error saving document:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleExecute = async () => {
    if (!selectedDocument) return

    setIsExecuting(true)

    try {
      const response = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: content,
          language: selectedDocument.language,
          options: {
            timeout: 10000,
            memoryLimit: 128,
          },
        }),
      })

      const result = await response.json()
      return result
    } catch (error) {
      return {
        output: "",
        error: "Failed to execute code",
        executionTime: 0,
        exitCode: 1,
        language: selectedDocument.language,
      }
    } finally {
      setIsExecuting(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === "s") {
        e.preventDefault()
        handleSave()
      }
      if (e.key === "Enter") {
        e.preventDefault()
        handleExecute()
      }
    }
  }

  const handleDocumentChange = (documentId: string) => {
    const doc = documents.find((d) => d.id === documentId)
    if (doc) {
      setSelectedDocument(doc)
      // If document is empty, load template
      if (!doc.content.trim()) {
        const languageConfig = SUPPORTED_LANGUAGES[doc.language]
        if (languageConfig?.template) {
          setContent(languageConfig.template)
        }
      }
    }
  }

  return (
    <div className="flex h-full">
      {/* Editor */}
      <div className="flex-1 flex flex-col">
        {/* Editor Header */}
        <div className="border-b bg-muted/5 px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Select value={selectedDocument?.id || ""} onValueChange={handleDocumentChange}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select a file" />
                </SelectTrigger>
                <SelectContent>
                  {documents.map((doc) => (
                    <SelectItem key={doc.id} value={doc.id}>
                      {doc.filename}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedDocument && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{SUPPORTED_LANGUAGES[selectedDocument.language]?.name || selectedDocument.language}</span>
                  <span>•</span>
                  <span>{content.split("\n").length} lines</span>
                  <span>•</span>
                  <span>{content.length} characters</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {canEdit && (
                <Button size="sm" onClick={handleSave} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? "Saving..." : "Save"}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Code Editor */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => canEdit && setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 p-4 font-mono text-sm bg-background border-0 resize-none focus:outline-none focus:ring-0"
          placeholder={
            selectedDocument
              ? canEdit
                ? "Start coding..."
                : "You have view-only access to this room"
              : "Select a file to start coding"
          }
          readOnly={!canEdit}
          spellCheck={false}
        />
      </div>

      {/* Execution Panel */}
      <ExecutionPanel
        onExecute={handleExecute}
        isExecuting={isExecuting}
        language={selectedDocument?.language || "javascript"}
      />
    </div>
  )
}
