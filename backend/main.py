import os
import psycopg

from fastapi import FastAPI, Depends
from prometheus_fastapi_instrumentator import Instrumentator
from routers.auth import router as auth_router
from routers.auth import get_current_user

app = FastAPI(
    title="K3 Bank Intelligent Banking API",
    version="2.0.0"
)

app.include_router(auth_router)

Instrumentator().instrument(app).expose(app)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/transactions")
def transactions(user=Depends(get_current_user)):

    with psycopg.connect(
        os.environ["DATABASE_URL"]
    ) as conn:

        rows = conn.execute(
            """
            SELECT t.id, t.account, t.amount, t.kind
            FROM transactions t
            JOIN accounts a
            ON t.account = a.account_number
            WHERE a.user_id = %s
            ORDER BY t.id
            """,
            (user["id"],)
        ).fetchall()

    return [
        dict(
            id=i,
            account=a,
            amount=float(v),
            kind=k
        )
        for i, a, v, k in rows
    ]


@app.get("/summary")
def summary(user=Depends(get_current_user)):

    rows = transactions(user)

    with psycopg.connect(
        os.environ["DATABASE_URL"]
    ) as conn:

        balance = conn.execute(
            """
            SELECT COALESCE(SUM(balance), 0)
            FROM accounts
            WHERE user_id = %s
            """,
            (user["id"],)
        ).fetchone()[0]

    return {
        "transactions": len(rows),
        "balance": float(balance)
    }

from routers.operations import router as operations_router
app.include_router(operations_router)

from routers.assistant import router as assistant_router
app.include_router(assistant_router)
