from etl.legacy.job import run as legacy
from etl.pyspark.job import run as spark
def test_reconciliation():
    assert legacy('data/transactions.csv')==spark('data/transactions.csv')
