"""
data_sources.py
===============
Sumber data BEI dengan fallback otomatis.
Sumber: Stockbit → Yahoo (dengan crumb/session) → IDX (cloudscraper)
"""

import os
import time
import logging
import threading
import requests
import yfinance as yf
from datetime import datetime, timedelta, timezone
from typing import Optional

logger = logging.getLogger(__name__)

STOCKBIT_API_KEY = os.getenv("STOCKBIT_API_KEY", "")
STOCKBIT_BASE    = "https://api.stockbit.com/v2.4"

_cache: dict = {}
_cache_lock  = threading.Lock()
CACHE_TTL    = 120


def _cache_get(key: str):
    with _cache_lock:
        entry = _cache.get(key)
        if entry and time.time() - entry["ts"] < CACHE_TTL:
            return entry["data"]
    return None


def _cache_set(key: str, data):
    with _cache_lock:
        _cache[key] = {"data": data, "ts": time.time()}
        # Cleanup expired entries setiap kali set — hindari memory leak
        now = time.time()
        expired = [k for k, v in _cache.items() if now - v["ts"] >= CACHE_TTL]
        for k in expired:
            del _cache[k]


def to_yahoo_symbol(ticker: str) -> str:
    ticker = ticker.upper().strip()
    if ticker.startswith("^") or "-" in ticker or "." in ticker:
        return ticker
    if len(ticker) == 4 and ticker.isalpha():
        return ticker if ticker.endswith(".JK") else f"{ticker}.JK"
    return ticker


def to_bare_symbol(ticker: str) -> str:
    return ticker.upper().replace(".JK", "").strip()


# ─────────────────────────────────────────────
#  SOURCE 1: YAHOO FINANCE
#  Pakai session + crumb agar tidak rate limit
# ─────────────────────────────────────────────
class YahooFinanceSource:
    name = "yahoo"
    _session  = None
    _crumb    = None
    _crumb_ts = 0

    HEADERS = {
        "User-Agent":      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        "Accept":          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "Connection":      "keep-alive",
    }

    def _get_session(self):
        if YahooFinanceSource._session is None:
            s = requests.Session()
            s.headers.update(self.HEADERS)
            try:
                s.get("https://finance.yahoo.com", timeout=8)
            except Exception:
                pass
            YahooFinanceSource._session = s
        return YahooFinanceSource._session

    def _get_crumb(self) -> Optional[str]:
        if YahooFinanceSource._crumb and time.time() - YahooFinanceSource._crumb_ts < 600:
            return YahooFinanceSource._crumb
        try:
            session = self._get_session()
            resp = session.get("https://query1.finance.yahoo.com/v1/test/getcrumb", timeout=8)
            if resp.status_code == 200 and resp.text.strip():
                YahooFinanceSource._crumb    = resp.text.strip()
                YahooFinanceSource._crumb_ts = time.time()
                logger.info(f"[Yahoo] Crumb OK")
                return YahooFinanceSource._crumb
        except Exception as e:
            logger.warning(f"[Yahoo] Crumb gagal: {e}")
        return None

    def _fetch_chart(self, symbol: str, range_: str = "1d", interval: str = "1d") -> Optional[dict]:
        crumb   = self._get_crumb()
        session = self._get_session()
        params  = {"range": range_, "interval": interval, "includePrePost": "false"}
        if crumb:
            params["crumb"] = crumb

        for base in [
            "https://query1.finance.yahoo.com/v8/finance/chart/{s}",
            "https://query2.finance.yahoo.com/v8/finance/chart/{s}",
        ]:
            try:
                resp = session.get(base.format(s=symbol), params=params, timeout=12)
                if resp.status_code == 429:
                    time.sleep(3)
                    continue
                resp.raise_for_status()
                result = resp.json().get("chart", {}).get("result", [])
                if result:
                    return result[0]
            except Exception as e:
                logger.debug(f"[Yahoo] {base} gagal: {e}")
        return None

    def get_quote(self, ticker: str) -> Optional[dict]:
        symbol    = to_yahoo_symbol(ticker)
        cache_key = f"yahoo_quote_{symbol}"
        if (c := _cache_get(cache_key)):
            return c

        chart = self._fetch_chart(symbol, "1d", "1d")
        if not chart:
            return self._fallback_yfinance(ticker)

        meta   = chart.get("meta", {})
        price  = float(meta.get("regularMarketPrice") or 0)
        # Saat market tutup, regularMarketPrice bisa null → ambil dari candle terakhir
        if price == 0:
            closes = chart.get("indicators", {}).get("quote", [{}])[0].get("close", [])
            price  = float(next((c for c in reversed(closes) if c), 0))
        prev   = float(meta.get("previousClose") or meta.get("chartPreviousClose") or price)
        change = price - prev

        data = {
            "source":        "yahoo",
            "ticker":        to_bare_symbol(ticker),
            "price":         round(price, 0),
            "open":          round(float(meta.get("regularMarketOpen") or price), 0),
            "high":          round(float(meta.get("regularMarketDayHigh") or price), 0),
            "low":           round(float(meta.get("regularMarketDayLow") or price), 0),
            "volume":        int(meta.get("regularMarketVolume") or 0),
            "prev_close":    round(prev, 0),
            "change":        round(change, 0),
            "change_pct":    round((change / prev * 100) if prev else 0, 2),
            "timestamp":     datetime.now().isoformat(),
            "is_realtime":   False,
            "delay_minutes": 15,
        }
        _cache_set(cache_key, data)
        logger.info(f"[Yahoo] {ticker} = {price}")
        return data

    def _fallback_yfinance(self, ticker: str) -> Optional[dict]:
        symbol = to_yahoo_symbol(ticker)
        try:
            hist = yf.Ticker(symbol).history(period="5d")
            if hist.empty:
                return None
            hist  = hist.dropna()
            price = round(float(hist["Close"].iloc[-1]), 0)
            prev  = round(float(hist["Close"].iloc[-2]), 0) if len(hist) > 1 else price
            chg   = price - prev
            return {
                "source":        "yahoo",
                "ticker":        to_bare_symbol(ticker),
                "price":         price,
                "open":          round(float(hist["Open"].iloc[-1]), 0),
                "high":          round(float(hist["High"].iloc[-1]), 0),
                "low":           round(float(hist["Low"].iloc[-1]), 0),
                "volume":        int(hist["Volume"].iloc[-1]),
                "prev_close":    prev,
                "change":        round(chg, 0),
                "change_pct":    round((chg / prev * 100) if prev else 0, 2),
                "timestamp":     datetime.now().isoformat(),
                "is_realtime":   False,
                "delay_minutes": 15,
            }
        except Exception as e:
            logger.warning(f"[Yahoo/yfinance] {ticker}: {e}")
            return None

    def get_history(self, ticker: str, period: str = "6mo", interval: str = "1d") -> Optional[list]:
        symbol    = to_yahoo_symbol(ticker)
        cache_key = f"yahoo_hist_{symbol}_{period}"
        if (c := _cache_get(cache_key)):
            return c

        # Coba direct API
        chart = self._fetch_chart(symbol, period, interval)
        if chart:
            ts     = chart.get("timestamp", [])
            q      = chart.get("indicators", {}).get("quote", [{}])[0]
            closes = q.get("close", [])
            opens  = q.get("open", [])
            highs  = q.get("high", [])
            lows   = q.get("low", [])
            vols   = q.get("volume", [])
            candles = []
            for i, t in enumerate(ts):
                try:
                    c = closes[i]
                    if c is None:
                        continue
                    candles.append({
                        "date":   datetime.fromtimestamp(t, tz=timezone.utc).astimezone(timezone(timedelta(hours=7))).strftime("%Y-%m-%d"),
                        "open":   round(float(opens[i] or c), 0),
                        "high":   round(float(highs[i] or c), 0),
                        "low":    round(float(lows[i] or c), 0),
                        "close":  round(float(c), 0),
                        "volume": int(vols[i] or 0),
                    })
                except (IndexError, TypeError):
                    continue
            if candles:
                _cache_set(cache_key, candles)
                return candles

        # Fallback yfinance
        try:
            df = yf.Ticker(symbol).history(period=period, interval=interval)
            if df.empty:
                return None
            candles = [{
                "date":   idx.strftime("%Y-%m-%d"),
                "open":   round(float(r["Open"]), 0),
                "high":   round(float(r["High"]), 0),
                "low":    round(float(r["Low"]), 0),
                "close":  round(float(r["Close"]), 0),
                "volume": int(r["Volume"]),
            } for idx, r in df.iterrows()]
            _cache_set(cache_key, candles)
            return candles
        except Exception as e:
            logger.warning(f"[Yahoo] history {ticker}: {e}")
            return None

    def get_batch(self, tickers: list) -> dict:
        result = {}
        for t in tickers:
            time.sleep(0.3)
            q = self.get_quote(t)
            if q and "error" not in q:
                result[t] = q
        return result

    def get_fundamentals(self, ticker: str) -> Optional[dict]:
        """Fetch fundamental data dari Yahoo Finance."""
        import yfinance as yf
        try:
            symbol = to_yahoo_symbol(ticker)
            info = yf.Ticker(symbol).info or {}
            if not info.get("trailingPE") and not info.get("returnOnEquity"):
                # Yahoo return kosong untuk ticker invalid/yg tidak dikenal
                logger.warning(f"[Yahoo] fundamentals kosong untuk {ticker}")
                return None
            roe = info.get("returnOnEquity")
            der = info.get("debtToEquity")
            npm = info.get("profitMargins")
            per = info.get("trailingPE")
            dy  = info.get("dividendYield")
            mc  = info.get("marketCap")
            sec = info.get("sector") or info.get("industry")
            # Yahoo returns ROE/NPM as decimals (0.23 → 23%), dividendYield varies
            return {
                "ticker":    ticker,
                "roe":       round(roe * 100, 1) if roe else None,
                "der":       round(der, 2) if der else None,
                "npm":       round(npm * 100, 1) if npm else None,
                "per":       round(per, 1) if per else None,
                "divYield":  round(dy, 1) if dy else None,
                "mcap":      mc,
                "sector":    sec,
            }
        except Exception as e:
            logger.warning(f"[Yahoo] fundamentals {ticker}: {e}")
            return None


# ─────────────────────────────────────────────
#  SOURCE 2: STOCKBIT
# ─────────────────────────────────────────────
class StockbitSource:
    name = "stockbit"

    def __init__(self):
        self.api_key = STOCKBIT_API_KEY
        self.headers = {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}

    def _is_configured(self) -> bool:
        return bool(self.api_key)

    def get_quote(self, ticker: str) -> Optional[dict]:
        if not self._is_configured():
            return None
        symbol    = to_bare_symbol(ticker)
        cache_key = f"stockbit_quote_{symbol}"
        if (c := _cache_get(cache_key)):
            return c
        try:
            resp  = requests.get(f"{STOCKBIT_BASE}/marketdata/summary/{symbol}", headers=self.headers, timeout=5)
            resp.raise_for_status()
            d     = resp.json().get("data", {})
            price = float(d.get("lastPrice", 0))
            prev  = float(d.get("prevPrice", 0))
            data  = {
                "source": "stockbit", "ticker": symbol,
                "price":  round(price, 0), "prev_close": round(prev, 0),
                "change": round(price - prev, 0),
                "change_pct": round((price - prev) / prev * 100 if prev else 0, 2),
                "volume": int(d.get("volume", 0)),
                "bid": float(d.get("bidPrice", 0)), "ask": float(d.get("askPrice", 0)),
                "timestamp": datetime.now().isoformat(), "is_realtime": True, "delay_minutes": 0,
            }
            _cache_set(cache_key, data)
            return data
        except Exception as e:
            logger.warning(f"[Stockbit] {e}")
            return None

    def get_history(self, ticker: str, days: int = 120) -> Optional[list]:
        if not self._is_configured():
            return None
        symbol    = to_bare_symbol(ticker)
        cache_key = f"stockbit_hist_{symbol}_{days}"
        if (c := _cache_get(cache_key)):
            return c
        try:
            end   = datetime.now().strftime("%Y-%m-%d")
            start = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")
            resp  = requests.get(f"{STOCKBIT_BASE}/financialdata/historical/{symbol}?startdate={start}&enddate={end}", headers=self.headers, timeout=10)
            resp.raise_for_status()
            candles = [{"date": i["date"], "open": round(float(i["open"]), 0), "high": round(float(i["high"]), 0), "low": round(float(i["low"]), 0), "close": round(float(i["close"]), 0), "volume": int(i["volume"])} for i in resp.json().get("data", [])]
            _cache_set(cache_key, candles)
            return candles
        except Exception as e:
            logger.warning(f"[Stockbit] History {ticker}: {e}")
            return None

    def get_orderbook(self, ticker: str) -> Optional[dict]:
        if not self._is_configured():
            return None
        symbol = to_bare_symbol(ticker)
        try:
            resp = requests.get(f"{STOCKBIT_BASE}/marketdata/orderbook/{symbol}", headers=self.headers, timeout=5)
            resp.raise_for_status()
            raw  = resp.json().get("data", {})
            return {"source": "stockbit", "ticker": symbol,
                    "bids": [{"price": b["price"], "volume": b["volume"]} for b in raw.get("bid", [])[:10]],
                    "asks": [{"price": a["price"], "volume": a["volume"]} for a in raw.get("ask", [])[:10]],
                    "timestamp": datetime.now().isoformat()}
        except Exception as e:
            logger.warning(f"[Stockbit] Orderbook: {e}")
            return None


# ─────────────────────────────────────────────
#  SOURCE 3: IDX via cloudscraper
# ─────────────────────────────────────────────
class IDXScraperSource:
    name = "idx"
    IDX_SUMMARY = "https://www.idx.co.id/primary/StockData/GetStockSummary"
    IDX_HISTORY = "https://www.idx.co.id/primary/StockData/GetChartStockd"
    _scraper    = None  # cache instance agar tidak buat baru setiap request

    def _get_scraper(self):
        if IDXScraperSource._scraper is not None:
            return IDXScraperSource._scraper
        try:
            import cloudscraper
            IDXScraperSource._scraper = cloudscraper.create_scraper(
                browser={"browser": "chrome", "platform": "darwin", "mobile": False}
            )
        except ImportError:
            logger.warning("[IDX] cloudscraper tidak ada, pakai requests")
            s = requests.Session()
            s.headers.update({
                "User-Agent":       "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
                "Referer":          "https://www.idx.co.id/id/market-data/stocks-data/stock-summary/",
                "Accept":           "application/json, text/javascript, */*; q=0.01",
                "X-Requested-With": "XMLHttpRequest",
            })
            IDXScraperSource._scraper = s
        return IDXScraperSource._scraper

    def get_quote(self, ticker: str) -> Optional[dict]:
        symbol    = to_bare_symbol(ticker)
        cache_key = f"idx_quote_{symbol}"
        if (c := _cache_get(cache_key)):
            return c
        try:
            resp = self._get_scraper().get(self.IDX_SUMMARY, params={"code": symbol, "length": 1, "start": 0}, timeout=12)
            resp.raise_for_status()
            item = (resp.json().get("data") or [{}])[0]
            if not item:
                return None
            price  = float(item.get("LastPrice", 0))
            prev   = float(item.get("PreviousPrice", 0))
            change = price - prev
            data   = {
                "source": "idx", "ticker": symbol,
                "price":  round(price, 0), "open": round(float(item.get("OpenPrice", 0)), 0),
                "high":   round(float(item.get("HighPrice", 0)), 0), "low": round(float(item.get("LowPrice", 0)), 0),
                "volume": int(item.get("Volume", 0)), "prev_close": round(prev, 0),
                "change": round(change, 0), "change_pct": round((change / prev * 100) if prev else 0, 2),
                "timestamp": datetime.now().isoformat(), "is_realtime": False, "delay_minutes": 10,
            }
            _cache_set(cache_key, data)
            return data
        except Exception as e:
            logger.warning(f"[IDX] {ticker}: {e}")
            return None

    def get_history(self, ticker: str, days: int = 120) -> Optional[list]:
        symbol    = to_bare_symbol(ticker)
        cache_key = f"idx_hist_{symbol}_{days}"
        if (c := _cache_get(cache_key)):
            return c
        try:
            end     = datetime.now().strftime("%Y%m%d")
            start   = (datetime.now() - timedelta(days=days)).strftime("%Y%m%d")
            resp    = self._get_scraper().get(self.IDX_HISTORY, params={"code": symbol, "startdate": start, "enddate": end}, timeout=15)
            resp.raise_for_status()
            candles = [{"date": i.get("Date", "")[:10], "open": round(float(i.get("OpenPrice", 0)), 0), "high": round(float(i.get("HighPrice", 0)), 0), "low": round(float(i.get("LowPrice", 0)), 0), "close": round(float(i.get("ClosePrice", 0)), 0), "volume": int(i.get("Volume", 0))} for i in resp.json().get("data", []) if i.get("ClosePrice")]
            _cache_set(cache_key, candles)
            return candles
        except Exception as e:
            logger.warning(f"[IDX] History {ticker}: {e}")
            return None

    def get_all_stocks(self) -> Optional[list]:
        cache_key = "idx_all_stocks"
        if (c := _cache_get(cache_key)):
            return c
        try:
            resp   = self._get_scraper().get(self.IDX_SUMMARY, params={"length": 800, "start": 0}, timeout=20)
            resp.raise_for_status()
            stocks = [{"ticker": i.get("Code", ""), "name": i.get("Name", ""), "price": float(i.get("LastPrice", 0)), "change_pct": float(i.get("ChangePct", 0)), "volume": int(i.get("Volume", 0)), "market_cap": float(i.get("MarketCap", 0))} for i in resp.json().get("data", []) if i.get("Code")]
            _cache_set(cache_key, stocks)
            return stocks
        except Exception as e:
            logger.warning(f"[IDX] get_all_stocks: {e}")
            return None

# ─────────────────────────────────────────────
#  SOURCE 4: POLYMARKET GAMMA API
# ─────────────────────────────────────────────
class PolymarketSource:
    name = "polymarket"
    BASE_URL = "https://gamma-api.polymarket.com"
    HEADERS = {"Accept": "application/json"}

    def get_events(self, active: bool = True, limit: int = 100) -> Optional[list]:
        """Fetch list of market events. Returns list of dicts with basic fields."""
        try:
            params = {"active": str(active).lower(), "limit": limit}
            resp = requests.get(f"{self.BASE_URL}/events", params=params, headers=self.HEADERS, verify=False, timeout=10)
            resp.raise_for_status()
            data = resp.json()
            return data.get("events", [])
        except Exception as e:
            logger.warning(f"[Polymarket] get_events error: {e}")
            return None

    def get_history(self, market_hash: str, limit: int = 100) -> Optional[list]:
        """Fetch historical price odds for a specific market (yes/no prices)."""
        try:
            resp = requests.get(f"{self.BASE_URL}/markets/{market_hash}/price-history", params={"limit": limit}, headers=self.HEADERS, verify=False, timeout=10)
            resp.raise_for_status()
            data = resp.json()
            history = []
            for entry in data.get("priceHistory", []):
                ts = entry.get("timestamp")
                yes = entry.get("priceYes")
                prob = round(float(yes) * 100, 2) if yes is not None else None
                history.append({"timestamp": ts, "probability": prob})
            return history
        except Exception as e:
            logger.warning(f"[Polymarket] get_history error for {market_hash}: {e}")
            return None



# Register Polymarket source in DataManager


# ─────────────────────────────────────────────
#  DATA MANAGER
# ─────────────────────────────────────────────
class DataManager:
    def __init__(self):
        self.stockbit = StockbitSource()
        self.yahoo    = YahooFinanceSource()
        self.idx      = IDXScraperSource()
        self.polymarket = PolymarketSource()

    def get_quote(self, ticker: str, source: str = "auto") -> dict:
        ticker = to_bare_symbol(ticker)
        srcs   = {"yahoo": self.yahoo, "stockbit": self.stockbit, "idx": self.idx}
        order  = [self.stockbit, self.yahoo, self.idx]

        if source != "auto":
            r = srcs[source].get_quote(ticker) if source in srcs else None
            return r if r else {"error": f"Sumber '{source}' gagal", "ticker": ticker}

        for src in order:
            try:
                r = src.get_quote(ticker)
                if r:
                    logger.info(f"[DM] {ticker} = {r.get('price')} ({src.name})")
                    return r
            except Exception as e:
                logger.warning(f"[DM] {src.name} gagal {ticker}: {e}")

        return {"error": "Semua sumber data gagal", "ticker": ticker}

    def get_history(self, ticker: str, days: int = 120, source: str = "auto") -> dict:
        ticker = to_bare_symbol(ticker)
        period = "5d" if days <= 5 else "1mo" if days <= 30 else "3mo" if days <= 90 else "6mo" if days <= 180 else "1y" if days <= 365 else "2y"
        order  = [self.stockbit, self.yahoo, self.idx]

        for src in order:
            if source != "auto" and src.name != source:
                continue
            try:
                r = src.get_history(ticker, period) if src.name == "yahoo" else src.get_history(ticker, days=days)
                if r:
                    logger.info(f"[DM] {ticker} history {src.name} ({len(r)} candles)")
                    return {"source": src.name, "ticker": ticker, "history": r, "count": len(r)}
            except Exception as e:
                logger.warning(f"[DM] {src.name} history gagal {ticker}: {e}")

        return {"error": "Semua sumber data gagal", "ticker": ticker}

    def get_batch_quotes(self, tickers: list, source: str = "auto") -> dict:
        import concurrent.futures
        result = {}
        with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
            fut = {ex.submit(self.get_quote, t, source): t for t in tickers}
            for f in concurrent.futures.as_completed(fut):
                t = fut[f]
                try:
                    q = f.result()
                    if q and "error" not in q:
                        result[t] = q
                except Exception:
                    pass
        return result

    def get_fundamentals(self, ticker: str) -> dict:
        ticker = to_bare_symbol(ticker)
        try:
            r = self.yahoo.get_fundamentals(ticker)
            if r:
                r["ticker"] = ticker
                logger.info(f"[DM] {ticker} fundamentals OK")
                return r
        except Exception as e:
            logger.warning(f"[DM] fundamentals {ticker}: {e}")
        return {"error": "Fundamental data tidak tersedia", "ticker": ticker}

    # Polymarket integration
    def get_polymarket_events(self, active: bool = True, limit: int = 100) -> Optional[list]:
        return self.polymarket.get_events(active=active, limit=limit)

    def get_polymarket_history(self, market_hash: str, limit: int = 100) -> Optional[list]:
        return self.polymarket.get_history(market_hash=market_hash, limit=limit)

    def get_batch_fundamentals(self, tickers: list) -> dict:
        import concurrent.futures
        result = {}
        with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
            fut = {ex.submit(self.get_fundamentals, t): t for t in tickers}
            for f in concurrent.futures.as_completed(fut):
                t = fut[f]
                try:
                    r = f.result()
                    if r and "error" not in r:
                        result[t] = r
                except Exception:
                    pass
        return result

    def get_orderbook(self, ticker: str) -> dict:
        r = self.stockbit.get_orderbook(to_bare_symbol(ticker))
        return r if r else {"error": "Butuh Stockbit API key", "ticker": ticker}

    def get_all_stocks(self) -> list:
        return self.idx.get_all_stocks() or []

    def health_check(self) -> dict:
        status = {}
        for name, src in [("yahoo", self.yahoo), ("stockbit", self.stockbit), ("idx", self.idx)]:
            if name == "stockbit" and not self.stockbit._is_configured():
                status[name] = {"ok": False, "error": "API key tidak dikonfigurasi"}
                continue
            try:
                r = src.get_quote("BBCA")
                status[name] = {"ok": bool(r and "error" not in r), "price": r.get("price") if r else None}
            except Exception as e:
                status[name] = {"ok": False, "error": str(e)}
        return status
