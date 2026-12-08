from pyspark.sql import SparkSession, functions as F
def run(path):
    spark=SparkSession.builder.master('local[2]').appName('K3 ETL').getOrCreate()
    try:
        df=spark.read.option('header',True).csv(path).withColumn('amount',F.col('amount').cast('decimal(18,2)'))
        df=df.filter((F.col('amount')>0)&F.col('kind').isin('deposit','withdrawal'))
        row=df.agg(F.count('*').alias('count'),F.sum(F.when(F.col('kind')=='deposit',F.col('amount')).otherwise(-F.col('amount'))).alias('total')).first()
        return row['count'],row['total'] or 0
    finally: spark.stop()
