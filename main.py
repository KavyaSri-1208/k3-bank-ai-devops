import os
import psycopg
from fastapi import FastAPI
from prometheus_fastapi_instrumentator import Instrumentator
app = FastAPI(title="K3 Bank Demo API")
Instrumentator().instrument(app).expose(app)
@app.get("/health")
def health():
    return {"status":"ok"}
@app.get("/transactions")
def transactions():
    with psycopg.connect(os.environ["DATABASE_URL"]) as conn:
        rows = conn.execute("SELECT id, account, amount, kind FROM transactions ORDER BY id").fetchall()
    return [dict(id=i,account=a,amount=float(v),kind=k) for i,a,v,k in rows]
@app.get("/summary")
def summary():
    rows=transactions()
    return {"transactions":len(rows),"balance":sum(x["amount"]*(1 if x["kind"]=="deposit" else -1) for x in rows)}
