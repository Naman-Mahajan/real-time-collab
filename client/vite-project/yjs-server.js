import http from "http"
import { WebSocketServer } from "ws"
import * as Y from "yjs"

const port = 1234
const docs = new Map()

const server = http.createServer()

// ✅ Correct constructor for ws v8+
const wss = new WebSocketServer({ server })

wss.on("connection", (socket, request) => {
  console.log("New connection:", request.url)

  const docName = request.url?.slice(1) || "default"

  let doc = docs.get(docName)
  if (!doc) {
    doc = new Y.Doc()
    docs.set(docName, doc)
  }

  // Send current document state to new client
  const state = Y.encodeStateAsUpdate(doc)
  socket.send(state)

  socket.on("message", (message) => {
    const update = new Uint8Array(message)
    Y.applyUpdate(doc, update)
  })

  doc.on("update", (update) => {
    for (const client of wss.clients) {
      if (client.readyState === 1) {
        client.send(update)
      }
    }
  })

  socket.on("close", () => {
    console.log("Connection closed")
  })
})

server.listen(port, () => {
  console.log(`Yjs server running at ws://localhost:${port}`)
})