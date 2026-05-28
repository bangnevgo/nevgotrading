"""
main.py — NEVGO Trading Pro Backend
"""

import logging
import json
import os
from typing import Optional, List
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel

from data_sources import DataManager

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="NEVGO Trading Pro — Backend API",
    description="Data BEI dari Yahoo Finance, Stockbit, dan IDX dengan fallback otomatis",
    version="1.0.0",
)

# CORS — izinkan semua port localhost (5173, 5174, 3000, dll)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

dm = DataManager()


class BatchRequest(BaseModel):
    tickers: List[str]
    source: Optional[str] = "auto"


class ChatRequest(BaseModel):
    messages: list
    api_key: Optional[str] = None
    model: Optional[str] = "claude-sonnet-4-20250506"


@app.get("/")
def root():
    return {
        "app":     "NEVGO Trading Pro Backend",
        "version": "1.0.0",
        "docs":    "/docs",
    }


@app.get("/health")
def health():
    status = dm.health_check()
    overall_ok = any(v.get("ok") for v in status.values())
    return JSONResponse(
        status_code=200 if overall_ok else 503,
        content={"status": "ok" if overall_ok else "degraded", "sources": status}
    )


@app.get("/quote/{ticker}")
def get_quote(
    ticker: str,
    source: str = Query("auto", description="yahoo | stockbit | idx | auto")
):
    result = dm.get_quote(ticker.upper(), source=source)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result)
    return result


@app.get("/history/{ticker}")
def get_history(
    ticker: str,
    days:   int = Query(120, ge=1, le=1825),
    source: str = Query("auto")
):
    result = dm.get_history(ticker.upper(), days=days, source=source)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result)
    return result


@app.get("/orderbook/{ticker}")
def get_orderbook(ticker: str):
    result = dm.get_orderbook(ticker.upper())
    if "error" in result:
        raise HTTPException(status_code=503, detail=result)
    return result


# GET version — dipanggil dari frontend
@app.get("/batch/quotes")
def get_batch_quotes_get(
    tickers: str = Query(..., description="Comma-separated tickers, contoh: BBCA,BBRI,BMRI"),
    source:  str = Query("auto")
):
    """
    GET /batch/quotes?tickers=BBCA,BBRI,BMRI
    """
    ticker_list = [t.strip().upper() for t in tickers.split(",") if t.strip()]
    if not ticker_list:
        raise HTTPException(status_code=400, detail="tickers tidak boleh kosong")
    if len(ticker_list) > 200:
        raise HTTPException(status_code=400, detail="Maksimal 200 ticker")

    result = dm.get_batch_quotes(ticker_list, source=source)
    return {"count": len(result), "quotes": result}

# Polymarket endpoints
@app.get("/polymarket/events")
def polymarket_events(
    active: bool = Query(True, description="Filter active markets"),
    limit: int = Query(100, ge=1, le=500, description="Maximum number of events to return")
):
    """Return list of Polymarket events (active/inactive)."""
    events = dm.get_polymarket_events(active=active, limit=limit)
    if events is None:
        raise HTTPException(status_code=502, detail="Failed to fetch Polymarket events")
    return {"count": len(events), "events": events}

@app.get("/polymarket/history/{market_hash}")
def polymarket_history(
    market_hash: str,
    limit: int = Query(100, ge=1, le=500, description="Number of historical points")
):
    """Return historical price odds for a specific Polymarket market."""
    history = dm.get_polymarket_history(market_hash=market_hash, limit=limit)
    if history is None:
        raise HTTPException(status_code=404, detail=f"History not found for market {market_hash}")
    return {"market_hash": market_hash, "count": len(history), "history": history}


# POST version — tetap ada untuk kompatibilitas
@app.post("/batch/quotes")
def get_batch_quotes_post(req: BatchRequest):
    """
    POST /batch/quotes
    Body: {"tickers": ["BBCA", "BBRI"], "source": "auto"}
    """
    if not req.tickers:
        raise HTTPException(status_code=400, detail="tickers tidak boleh kosong")
    if len(req.tickers) > 200:
        raise HTTPException(status_code=400, detail="Maksimal 200 ticker")

    tickers = [t.upper() for t in req.tickers]
    result  = dm.get_batch_quotes(tickers, source=req.source)
    return {"count": len(result), "quotes": result}


@app.get("/fundamentals/{ticker}")
def get_fundamentals(ticker: str):
    result = dm.get_fundamentals(ticker.upper())
    if "error" in result:
        raise HTTPException(status_code=404, detail=result)
    return result


@app.get("/batch/fundamentals")
def get_batch_fundamentals(
    tickers: str = Query(..., description="Comma-separated tickers, contoh: BBCA,BBRI,BMRI"),
):
    ticker_list = [t.strip().upper() for t in tickers.split(",") if t.strip()]
    if not ticker_list:
        raise HTTPException(status_code=400, detail="tickers tidak boleh kosong")
    if len(ticker_list) > 200:
        raise HTTPException(status_code=400, detail="Maksimal 200 ticker")

    result = dm.get_batch_fundamentals(ticker_list)
    return {"count": len(result), "fundamentals": result}


@app.get("/screener/all")
def get_all_stocks(
    min_price:  Optional[float] = Query(None),
    max_price:  Optional[float] = Query(None),
    min_volume: Optional[int]   = Query(None),
    sort_by:    str             = Query("volume"),
    limit:      int             = Query(50, ge=1, le=800),
):
    stocks = dm.get_all_stocks()
    if not stocks:
        raise HTTPException(status_code=503, detail="Gagal mengambil data dari IDX")

    if min_price is not None:
        stocks = [s for s in stocks if s.get("price", 0) >= min_price]
    if max_price is not None:
        stocks = [s for s in stocks if s.get("price", 0) <= max_price]
    if min_volume is not None:
        stocks = [s for s in stocks if s.get("volume", 0) >= min_volume]

    if sort_by in {"volume", "change_pct", "market_cap", "price"}:
        stocks = sorted(stocks, key=lambda x: x.get(sort_by, 0), reverse=True)

    return {"count": len(stocks[:limit]), "total": len(stocks), "data": stocks[:limit]}


@app.get("/market/summary")
def get_market_summary():
    import datetime as dt
    ihsg     = dm.get_quote("^JKSE",   source="yahoo")
    lq45     = dm.get_quote("^JKLQ45", source="yahoo")
    all_stks = dm.get_all_stocks()

    top_gainers = top_losers = top_volume = []
    if all_stks:
        srt = sorted(all_stks, key=lambda x: x.get("change_pct", 0), reverse=True)
        top_gainers = srt[:5]
        top_losers  = srt[-5:][::-1]
        top_volume  = sorted(all_stks, key=lambda x: x.get("volume", 0), reverse=True)[:5]
    else:
        # Fallback: rank from Yahoo batch data
        common_tickers = ["BBCA","BBRI","BMRI","BBNI","TLKM","ASII","UNVR","ICBP","PTBA","ADRO","KLBF","SMGR","BREN","MYOR","GOTO","PGEO","MEDC","PGAS","AKRA","EXCL","ISAT"]
        batch = dm.get_batch_quotes(common_tickers, source="yahoo")
        with_price = {t: q for t, q in batch.items() if q.get("price")}
        if with_price:
            srt = sorted(with_price.values(), key=lambda x: x.get("change_pct", 0), reverse=True)
            top_gainers = [{"ticker": s["ticker"], "change_pct": s["change_pct"], "price": s["price"]} for s in srt[:5]]
            top_losers  = [{"ticker": s["ticker"], "change_pct": s["change_pct"], "price": s["price"]} for s in srt[-5:][::-1]]
            top_volume  = sorted(with_price.values(), key=lambda x: x.get("volume", 0), reverse=True)[:5]

    return {
        "timestamp":   dt.datetime.now().isoformat(),
        "ihsg":        ihsg if "error" not in ihsg else {"error": "IHSG tidak tersedia"},
        "lq45":        lq45 if "error" not in lq45 else {"error": "LQ45 tidak tersedia"},
        "top_gainers": top_gainers,
        "top_losers":  top_losers,
        "top_volume":  top_volume,
    }


@app.get("/api/context")
def get_context():
    """Return market context for AI assistant."""
    import datetime as dt
    ihsg = dm.get_quote("^JKSE", source="yahoo")
    batch = dm.get_batch_quotes(["BBCA","BBRI","BMRI","BBNI","TLKM","ASII","UNVR","ICBP","PTBA","ADRO","KLBF","SMGR","BREN","MYOR","GOTO"], source="yahoo")
    return {
        "timestamp": dt.datetime.now().isoformat(),
        "ihsg": ihsg if "error" not in ihsg else None,
        "top_stocks": [
            {"ticker": t, "price": q.get("price"), "change_pct": q.get("change_pct"), "volume": q.get("volume")}
            for t, q in batch.items() if q.get("price")
        ],
    }


@app.post("/api/chat")
async def chat(req: ChatRequest):
    """Chat dengan Claude AI — streaming response."""
    api_key = req.api_key or os.getenv("ANTHROPIC_API_KEY") or os.getenv("OPENROUTER_API_KEY")
    if not api_key:
        return JSONResponse(
            status_code=400,
            content={"error": "API Key tidak ditemukan. Set ANTHROPIC_API_KEY di .env atau kirim dari frontend."}
        )

    try:
        # Try Anthropic SDK first
        import anthropic
        client = anthropic.AsyncAnthropic(api_key=api_key)

        # Convert messages to Anthropic format
        system_msg = None
        anthro_messages = []
        for msg in req.messages:
            if msg["role"] == "system":
                system_msg = msg["content"]
            else:
                anthro_messages.append({"role": msg["role"], "content": msg["content"]})

        # If no system message, add default
        if not system_msg:
            system_msg = "Kamu adalah asisten trading NEVGO yang membantu analisa saham BEI. Jawab dengan singkat, jelas, dan dalam Bahasa Indonesia. Gunakan data real yang tersedia."

        async def generate():
            try:
                async with client.messages.stream(
                    model=req.model,
                    max_tokens=2000,
                    system=system_msg,
                    messages=anthro_messages,
                ) as stream:
                    async for chunk in stream:
                        if chunk.type == "content_block_delta" and chunk.delta.text:
                            yield f"data: {json.dumps({'text': chunk.delta.text})}\n\n"
                yield "data: [DONE]\n\n"
            except Exception as e:
                yield f"data: {json.dumps({'error': str(e)})}\n\n"

        return StreamingResponse(generate(), media_type="text/event-stream")

    except ImportError:
        # Fallback: OpenRouter API
        import httpx
        async def generate_openrouter():
            headers = {
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:5173",
                "X-Title": "Nevgo Trading Pro",
            }
            payload = {
                "model": "anthropic/claude-sonnet-4-20250506",
                "max_tokens": 2000,
                "stream": True,
                "messages": req.messages,
            }
            async with httpx.AsyncClient(timeout=60) as client:
                async with client.stream("POST", "https://openrouter.ai/api/v1/chat/completions",
                                         json=payload, headers=headers) as resp:
                    if resp.status_code != 200:
                        err = await resp.aread()
                        yield f"data: {json.dumps({'error': f'HTTP {resp.status_code}: {err.decode()[:200]}'})}\n\n"
                        return
                    async for line in resp.aiter_lines():
                        if line.startswith("data: "):
                            yield line + "\n\n"
            yield "data: [DONE]\n\n"

        return StreamingResponse(generate_openrouter(), media_type="text/event-stream")


@app.post("/api/chat/direct")
async def chat_direct(req: ChatRequest):
    """Non-streaming chat — untuk AI Insights dan analisa."""
    api_key = req.api_key or os.getenv("ANTHROPIC_API_KEY") or os.getenv("OPENROUTER_API_KEY")
    if not api_key:
        return JSONResponse(
            status_code=400,
            content={"error": "API Key tidak ditemukan di environment."}
        )

    try:
        import anthropic
        client = anthropic.Anthropic(api_key=api_key)

        system_msg = None
        anthro_messages = []
        for msg in req.messages:
            if msg["role"] == "system":
                system_msg = msg["content"]
            else:
                anthro_messages.append({"role": msg["role"], "content": msg["content"]})

        response = client.messages.create(
            model=req.model,
            max_tokens=2000,
            system=system_msg,
            messages=anthro_messages,
        )
        text = "".join(block.text for block in response.content if block.type == "text")
        return {"content": text}

    except ImportError:
        import httpx
        try:
            resp = httpx.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json={"model": "anthropic/claude-sonnet-4-20250506", "max_tokens": 2000, "messages": req.messages},
                timeout=60,
            )
            resp.raise_for_status()
            data = resp.json()
            return {"content": data["choices"][0]["message"]["content"]}
        except Exception as e:
            return JSONResponse(status_code=502, content={"error": str(e)})
