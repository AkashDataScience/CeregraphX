
import asyncio
import sys
import os
import json
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

# Add CeregraphX to python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from core.loop import AgentLoop4
import core.loop
from mcp_servers.multi_mcp import MultiMCP

# Global State
multi_mcp = None
agent_loop = None
active_websockets: set[WebSocket] = set()

def broadcast_log(title, payload=None, symbol="🟢", **kwargs):
    """
    Monkeypatched logger to stream logs to WebSockets.
    """
    # Create structured log message
    log_entry = {
        "type": "log",
        "symbol": symbol,
        "title": title,
        "payload": payload
    }
    
    # Fire and forget broadcast
    for ws in list(active_websockets):
        try:
            asyncio.create_task(ws.send_json(log_entry))
        except Exception:
            pass
            
    # Also print to console for debugging
    print(f"{symbol} {title}")

@asynccontextmanager
async def lifespan(app: FastAPI):
    global multi_mcp, agent_loop
    
    # Startup
    print("🚀 Starting CeregraphX Backend...")
    multi_mcp = MultiMCP()
    await multi_mcp.start()
    
    agent_loop = AgentLoop4(multi_mcp=multi_mcp)
    
    # Monkeypatch logging
    original_log_step = core.loop.log_step
    core.loop.log_step = lambda *args, **kwargs: (
        broadcast_log(*args, **kwargs),
        original_log_step(*args, **kwargs)
    )
    
    yield
    
    # Shutdown
    print("🛑 Shutting down CeregraphX Backend...")
    await multi_mcp.stop()

app = FastAPI(lifespan=lifespan)

# Allow CORS for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

async def run_query(query: str):
    """Run agent query and return result"""
    context = await agent_loop.run(
        query=query,
        file_manifest=[],
        globals_schema={},
        uploaded_files=[]
    )
    if context:
        summary = context.get_execution_summary()
        if "final_outputs" in summary and summary["final_outputs"]:
            # Extract the first value from the dictionary
            outputs = summary["final_outputs"]
            if isinstance(outputs, dict):
                 # Return the first value found (e.g. the markdown report)
                return str(next(iter(outputs.values())))
            return str(outputs)
        else:
             # Fallback to finding Summarizer output
            summarizer_node = next((n for n in context.plan_graph.nodes if context.plan_graph.nodes[n].get("agent") == "SummarizerAgent"), None)
            if summarizer_node:
                return str(context.plan_graph.nodes[summarizer_node].get("output"))
    return "No output produced."

@app.websocket("/api/ws/chat")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_websockets.add(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                query = msg.get("query")
                if not query:
                    continue
                
                await websocket.send_json({"type": "status", "status": "processing", "message": "Thinking..."})
                
                # Run the agent
                result = await run_query(query)
                
                await websocket.send_json({
                    "type": "result", 
                    "content": result
                })
                
            except json.JSONDecodeError:
                pass
            except Exception as e:
                await websocket.send_json({"type": "error", "message": str(e)})
                
    except WebSocketDisconnect:
        active_websockets.remove(websocket)
    except Exception as e:
        print(f"WebSocket error: {e}")
        if websocket in active_websockets:
            active_websockets.remove(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
