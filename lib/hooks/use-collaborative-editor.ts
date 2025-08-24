"use client"

import { useState } from "react"
import { useWebSocket } from "./use-websocket"

interface CollaborativeEditorOptions {
  roomId: string
  documentId: string
  userId: string
  onContentChange?: (content: string) => void
  onCursorChange?: (cursor: { line: number; column: number }) => void
}

export function useCollaborativeEditor(options: CollaborativeEditorOptions) {
  const { roomId, documentId, userId, onContentChange, onCursorChange } = options
  const [content, setContent] = useState("")
  const [cursors, setCursors] = useState<Record<string, { line: number; column: number }>>({})

  const { isConnected, sendMessage } = useWebSocket(`ws://localhost:3001/room/${roomId}`, {
    onMessage: (data) => {
      switch (data.type) {
        case "content-change":
          if (data.documentId === documentId && data.userId !== userId) {
            setContent(data.content)
            onContentChange?.(data.content)
          }
          break
        case "cursor-change":
          if (data.userId !== userId) {
            setCursors((prev) => ({
              ...prev,
              [data.userId]: data.cursor,
            }))
          }
          break
        case "user-left":
          setCursors((prev) => {
            const next = { ...prev }
            delete next[data.userId]
            return next
          })
          break
      }
    },
  })

  const updateContent = (newContent: string) => {
    setContent(newContent)
    sendMessage({
      type: "content-change",
      roomId,
      documentId,
      userId,
      content: newContent,
    })
  }

  const updateCursor = (cursor: { line: number; column: number }) => {
    sendMessage({
      type: "cursor-change",
      roomId,
      documentId,
      userId,
      cursor,
    })
    onCursorChange?.(cursor)
  }

  return {
    content,
    cursors,
    isConnected,
    updateContent,
    updateCursor,
  }
}
