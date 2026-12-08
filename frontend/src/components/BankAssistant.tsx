import React,{useEffect,useRef,useState} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {useAuth} from '../context/AuthContext';
import {apiRequest} from '../services/api';
import './assistant.css';
type Turn={role:'user'|'assistant',content:string};
const suggestions:Record<string,string[]>={customer:['How do I transfer demo funds?','Explain EMI with an example','How can I plan a budget?'],employee:['Explain the KYC demo workflow','How should I handle a support request?'],manager:['Explain loan review criteria','What are common banking risks?'],admin:['Explain Jenkins CI/CD stages','How do I troubleshoot Docker deployment?','Explain Python to PySpark migration checks']};
export default function BankAssistant(){
 const {user,token}=useAuth();
 const [question,setQuestion]=useState(''),[messages,setMessages]=useState<Turn[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[retry,setRetry]=useState(''),[typing,setTyping]=useState(''),[copied,setCopied]=useState(-1);
 const log=useRef<HTMLDivElement>(null),lock=useRef(false),controller=useRef<AbortController|null>(null),timer=useRef<number|null>(null);
 useEffect(()=>()=>{controller.current?.abort();if(timer.current!==null)window.clearInterval(timer.current);},[]);
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight;},[messages,busy,typing,error]);
 async function ask(q:string){
  q=q.trim();if(!q||lock.current||!token)return;
  lock.current=true;setBusy(true);setError('');setRetry('');setQuestion('');setCopied(-1);
  const history=messages.slice(-8).map(m=>({...m,content:m.content.slice(0,6000)}));
  setMessages([...messages,{role:'user',content:q}]);
  const abort=new AbortController();controller.current=abort;
  try{
   const result=await apiRequest<{answer:string}>('/assistant/chat',{method:'POST',body:JSON.stringify({question:q,history}),signal:abort.signal},token);
   if(abort.signal.aborted)return;
   const answer=result.answer;let pos=0;setTyping('');
   timer.current=window.setInterval(()=>{pos+=Math.max(12,Math.ceil(answer.length/100));setTyping(answer.slice(0,pos));if(pos>=answer.length){window.clearInterval(timer.current!);timer.current=null;setMessages(m=>[...m,{role:'assistant',content:answer}]);setTyping('');setBusy(false);lock.current=false;}},20);
  }catch(e){if(!abort.signal.aborted){setMessages(messages);setError(String(e));setRetry(q);setBusy(false);lock.current=false;}}
 }
 async function copy(text:string,i:number){try{await navigator.clipboard.writeText(text);setCopied(i);}catch{setError('Clipboard unavailable. Select the response and copy manually.');}}
 return <section className="v3-panel k3-chat"><div className="k3-chat-head"><div><small>GROQ · INTELLIGENT BANKING</small><h2>✧ K3 AI Assistant</h2><p>Your {user?.role} workspace companion</p></div><button disabled={busy} onClick={()=>{setMessages([]);setError('');setRetry('');setCopied(-1);}}>Clear chat</button></div><p className="k3-chat-note">Demo only. Never enter personal details, account numbers, passwords or API keys. Recent chat messages are sent to Groq for context. AI cannot access accounts or execute transactions. Chat is cleared when leaving this page.</p><div className="k3-chat-log" ref={log} aria-live="polite">{messages.length===0&&<p>Hi! How can I help you today?</p>}{messages.map((m,i)=><div key={i} className={'k3-bubble '+(m.role==='user'?'mine':'')}><b>{m.role==='user'?'You':'K3 AI'}</b>{m.role==='assistant'?<><div className="k3-markdown"><ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml components={{a:({children})=><span>{children}</span>,img:()=>null}}>{m.content}</ReactMarkdown></div><button className="k3-copy" onClick={()=>void copy(m.content,i)}>{copied===i?'Copied ✓':'Copy response'}</button></>:<div>{m.content}</div>}</div>)}{busy&&(typing?<div className="k3-bubble"><b>K3 AI</b><div>{typing}▍</div></div>:<p className="k3-thinking" role="status">Thinking <span>•••</span></p>)}{error&&<div role="alert" className="k3-error">{error} {retry&&<button disabled={busy} onClick={()=>void ask(retry)}>Retry</button>}</div>}</div><div className="k3-chat-suggestions">{(suggestions[user?.role||'customer']||[]).map(q=><button key={q} disabled={busy} onClick={()=>void ask(q)}>{q}</button>)}</div><form onSubmit={e=>{e.preventDefault();void ask(question);}}><textarea aria-label="Ask K3 AI" placeholder="Ask a question…" maxLength={2000} value={question} onChange={e=>setQuestion(e.target.value)}/><button className="v3-primary" disabled={busy||!question.trim()}>Send ↗</button></form></section>;
}
