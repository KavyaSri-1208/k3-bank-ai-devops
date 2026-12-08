from pathlib import Path
from genai.agent import ask
answer=ask('Give exactly three numbered banking ETL migration checks using synthetic data only.')
if len(answer)<100: raise RuntimeError('AI response too short')
Path('reports').mkdir(exist_ok=True)
Path('reports/ai-response.txt').write_text(answer)
print(answer)
