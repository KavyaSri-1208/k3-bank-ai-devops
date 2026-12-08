import os
from openai import OpenAI
def ask(question):
    client=OpenAI(api_key=os.environ["GROQ_API_KEY"],base_url="https://api.groq.com/openai/v1")
    result=client.chat.completions.create(model=os.getenv("GROQ_MODEL","openai/gpt-oss-20b"),messages=[{"role":"system","content":"You are a banking ETL demo assistant. Use synthetic data only. Give recommendations, not claims of executed tests."},{"role":"user","content":question[:6000]}])
    answer=result.choices[0].message.content
    if not answer or not answer.strip(): raise RuntimeError("Empty AI response")
    return answer
