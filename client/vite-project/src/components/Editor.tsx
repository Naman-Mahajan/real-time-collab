import { useEffect, useRef } from "react"
import Quill from "quill"
import * as Y from "yjs"
import { QuillBinding } from "y-quill"

import "quill/dist/quill.snow.css"

interface EditorProps {
  documentId: string
}

export default function Editor({ documentId }: EditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null)
  const quillRef = useRef<Quill | null>(null)

  useEffect(() => {
    if (!editorRef.current || quillRef.current) return

    const ydoc = new Y.Doc()
    const yText = ydoc.getText("quill")

    // 🔥 Raw WebSocket connection
    const socket = new WebSocket(`ws://localhost:1234/${documentId}`)
    socket.binaryType = "arraybuffer"

    socket.onmessage = (event) => {
      const update = new Uint8Array(event.data)
      Y.applyUpdate(ydoc, update)
    }

    ydoc.on("update", (update) => {
      socket.send(update)
    })

    const quill = new Quill(editorRef.current, {
      theme: "snow",
    })

    quillRef.current = quill

    new QuillBinding(yText, quill)

    return () => {
    //   socket.close()
    //   ydoc.destroy()
    }
  }, [documentId])

  return <div ref={editorRef} style={{ height: "500px" }} />
}