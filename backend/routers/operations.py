from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from database import get_connection
from routers.auth import get_current_user
import secrets
router=APIRouter(prefix='/bank',tags=['Banking demo'])
def role(u,*allowed):
    if u['role'] not in allowed: raise HTTPException(403,'Access denied')
def audit(c,u,action):
    c.execute('INSERT INTO audit_logs(user_id,action) VALUES (%s,%s)',(u['id'],action))
class Money(BaseModel):
    account: str
    amount: Decimal=Field(gt=0,le=1000000,decimal_places=2)
    destination: str=''
class Request(BaseModel):
    kind: str
    details: str=Field(min_length=1,max_length=500)
class Decision(BaseModel):
    status: str
@router.get('/accounts')
def accounts(u=Depends(get_current_user)):
    role(u,'customer')
    with get_connection() as c: return c.execute('SELECT account_number,account_type,balance,status FROM accounts WHERE user_id=%s',(u['id'],)).fetchall()
@router.post('/money/{kind}')
def money(kind:str,p:Money,u=Depends(get_current_user)):
    role(u,'customer')
    if kind not in ('deposit','withdrawal','transfer'): raise HTTPException(400,'Invalid operation')
    if kind=='transfer' and (not p.destination or p.destination==p.account): raise HTTPException(400,'Invalid destination')
    with get_connection() as c:
        keys=sorted({p.account,p.destination} if kind=='transfer' else {p.account})
        rows=c.execute('SELECT * FROM accounts WHERE account_number=ANY(%s) ORDER BY account_number FOR UPDATE',(keys,)).fetchall()
        a=next((r for r in rows if r['account_number']==p.account and r['user_id']==u['id']),None)
        if not a or a['status']!='active': raise HTTPException(404,'Active account not found')
        if kind!='deposit' and a['balance']<p.amount: raise HTTPException(400,'Insufficient balance')
        if kind=='transfer':
            b=next((r for r in rows if r['account_number']==p.destination and r['status']=='active'),None)
            if not b: raise HTTPException(404,'Destination not found')
            c.execute('UPDATE accounts SET balance=balance+%s WHERE id=%s',(p.amount,b['id']))
            c.execute("INSERT INTO transactions(account,amount,kind) VALUES (%s,%s,'deposit')",(p.destination,p.amount))
        delta=p.amount if kind=='deposit' else -p.amount
        c.execute('UPDATE accounts SET balance=balance+%s WHERE id=%s',(delta,a['id']))
        c.execute('INSERT INTO transactions(account,amount,kind) VALUES (%s,%s,%s)',(p.account,p.amount,'deposit' if kind=='deposit' else 'withdrawal'))
        audit(c,u,kind.upper())
    return {'status':'completed'}
@router.get('/requests')
def requests(u=Depends(get_current_user)):
    with get_connection() as c:
        if u['role']=='customer': return c.execute('SELECT id,kind,details,status,created_at FROM demo_requests WHERE user_id=%s ORDER BY id DESC',(u['id'],)).fetchall()
        role(u,'employee','manager','admin')
        return c.execute('SELECT id,user_id,kind,details,status,created_at FROM demo_requests ORDER BY id DESC').fetchall()
@router.post('/requests')
def request(p:Request,u=Depends(get_current_user)):
    role(u,'customer')
    if p.kind not in ('loan','card','support','kyc'): raise HTTPException(400,'Invalid request')
    with get_connection() as c:
        r=c.execute('INSERT INTO demo_requests(user_id,kind,details) VALUES (%s,%s,%s) RETURNING id',(u['id'],p.kind,p.details)).fetchone(); audit(c,u,'REQUEST_'+p.kind.upper()); return r
@router.patch('/requests/{id}')
def decide(id:int,p:Decision,u=Depends(get_current_user)):
    role(u,'employee','manager','admin')
    with get_connection() as c:
        r=c.execute('SELECT * FROM demo_requests WHERE id=%s FOR UPDATE',(id,)).fetchone()
        if not r: raise HTTPException(404,'Request not found')
        if r['status']!='pending': raise HTTPException(409,'Already processed')
        if u['role']=='employee' and r['kind'] not in ('support','kyc'): raise HTTPException(403,'Manager approval required')
        if p.status not in ('approved','rejected'): raise HTTPException(400,'Invalid status')
        c.execute('UPDATE demo_requests SET status=%s WHERE id=%s',(p.status,id)); audit(c,u,'REQUEST_'+p.status.upper())
    return {'status':p.status}
@router.get('/users')
def users(u=Depends(get_current_user)):
    role(u,'employee','manager','admin')
    with get_connection() as c: return c.execute("SELECT id,full_name,email,role,is_active FROM users WHERE (%s='admin' OR role='customer' OR (%s='manager' AND role='employee')) ORDER BY id",(u['role'],u['role'])).fetchall()
@router.get('/audit')
def logs(u=Depends(get_current_user)):
    role(u,'admin')
    with get_connection() as c: return c.execute('SELECT id,user_id,action,created_at FROM audit_logs ORDER BY id DESC LIMIT 200').fetchall()
@router.get('/metrics-summary')
def metrics(u=Depends(get_current_user)):
    role(u,'employee','manager','admin')
    with get_connection() as c: return c.execute("SELECT (SELECT count(*) FROM users WHERE role='customer') AS customers,(SELECT count(*) FROM demo_requests WHERE status='pending') AS pending,(SELECT count(*) FROM accounts) AS accounts").fetchone()
