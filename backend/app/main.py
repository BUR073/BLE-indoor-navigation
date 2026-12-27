from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI(title="BLE Nav Backend")

@app.get("/health")
def health():
    return {"status": "ok"}

@app.websocket("/ws/nav/{session_id}")
async def nav_ws(websocket: WebSocket, session_id: str):
    await websocket.accept()
    try:
        while True:
            payload = await websocket.receive_json()
            readings = payload.get("readings", [])
            await websocket.send_json({
                "session_id": session_id,
                "timestamp_ms": payload.get("timestamp_ms"),
                "received_count": len(readings),
                "position": None,
            })
    except WebSocketDisconnect:
        pass
