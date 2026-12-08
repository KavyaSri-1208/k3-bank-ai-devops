import csv
from decimal import Decimal, InvalidOperation
def run(path):
    total=Decimal(0); count=0
    with open(path) as f:
        for row in csv.DictReader(f):
            try: amount=Decimal(row['amount'])
            except InvalidOperation: continue
            if not amount.is_finite() or amount<=0 or row['kind'] not in ('deposit','withdrawal'): continue
            total+=amount if row['kind']=='deposit' else -amount
            count+=1
    return count,total
