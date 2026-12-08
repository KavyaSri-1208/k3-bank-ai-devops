from etl.legacy.job import run
def test_sample():
    assert run('data/transactions.csv')==(2,75)
