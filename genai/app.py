import streamlit as st
from pathlib import Path
from agent import ask
st.set_page_config(page_title="K3 Bank GenAI",page_icon="🏦")
st.title("K3 Bank | GenAI Assistant")
st.caption("Synthetic data only • Groq • ETL recommendations")
if st.button("Generate ETL migration checks"):
    st.session_state.question="Give exactly three numbered checks for migrating Python banking ETL to PySpark."
q=st.text_area("Ask the AI assistant",value=st.session_state.get("question",""))
if st.button("Generate response") and q.strip():
    try: st.markdown(ask(q))
    except Exception: st.error("AI request failed. Check server credentials and connectivity.")
p=Path("/reports/ai-response.txt")
if p.is_file():
    st.subheader("Latest Jenkins AI response")
    st.markdown(p.read_text())
