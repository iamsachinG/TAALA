import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, ArrowRight, Check, CheckCircle2, ChevronDown, Copy, Eye, EyeOff, Fingerprint, KeyRound, LockKeyhole, Moon, Monitor, RefreshCw, RotateCw, ShieldCheck, Sparkles, Sun, Trash2, X } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import { analyzePassword } from './utils/analyzePassword.js';
import { entropyBits, generatePassword, getCharacterPool } from './utils/passwordGenerator.js';

const initialOptions = { length:20, uppercase:true, lowercase:true, numbers:true, symbols:true };
const presets = { Medium:{length:14,uppercase:true,lowercase:true,numbers:true,symbols:false}, Strong:{length:20,uppercase:true,lowercase:true,numbers:true,symbols:true}, 'Very strong':{length:32,uppercase:true,lowercase:true,numbers:true,symbols:true} };

function App() {
  const [theme,setTheme] = useState(() => localStorage.getItem('taala-theme') || localStorage.getItem('keyshield-theme') || 'system');
  const [themeMenuOpen,setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef(null);
  const [dark,setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const [tab,setTab] = useState('generate');
  const [options,setOptions] = useState(initialOptions);
  const [passwords,setPasswords] = useState([]);
  const [showGenerated,setShowGenerated] = useState(true);
  const [input,setInput] = useState('');
  const [showInput,setShowInput] = useState(false);
  const [toast,setToast] = useState('');
  const [error,setError] = useState('');
  const [preset,setPreset] = useState('');
  const result = useMemo(() => analyzePassword(input),[input]);
  const pool = getCharacterPool(options);
  const entropy = entropyBits(options.length,pool.length);

  useEffect(() => {
    localStorage.setItem('taala-theme',theme);
    const update = () => setDark(theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches));
    update();
    document.documentElement.dataset.theme = theme === 'system' ? (dark ? 'dark' : 'light') : theme;
    const media = matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change',update);
    return () => media.removeEventListener('change',update);
  },[theme,dark]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''),2200); return () => clearTimeout(timer); },[toast]);
  useEffect(() => {
    const closeOnOutsideClick = (event) => { if (!themeMenuRef.current?.contains(event.target)) setThemeMenuOpen(false); };
    const closeOnEscape = (event) => { if (event.key === 'Escape') setThemeMenuOpen(false); };
    document.addEventListener('pointerdown',closeOnOutsideClick);
    window.addEventListener('keydown',closeOnEscape);
    return () => { document.removeEventListener('pointerdown',closeOnOutsideClick); window.removeEventListener('keydown',closeOnEscape); };
  },[]);

  function makePasswords(nextOptions=options) {
    try {
      const generated = [generatePassword(nextOptions)];
      setPasswords(generated); setShowGenerated(true); setError('');
    } catch (e) { setError(e.message); setPasswords([]); }
  }
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); setToast('Copied to clipboard'); }
    catch { setToast('Clipboard access unavailable'); }
  }
  function applyPreset(name) {
    const next = {...options,...presets[name]}; setOptions(next); setPreset(name); makePasswords(next);
  }
  return <div className="app-shell" id="top">
    <header className="topbar"><a className="brand" href="#top" aria-label="TAALA home"><span className="brand-mark">त</span><span>TAALA<small>Passwords, securely yours.</small></span></a><nav className="main-nav"><a href="#generator" onClick={()=>setTab('generate')}>Generator</a><a href="#generator" onClick={()=>setTab('analyze')}>Analyzer</a><a href="#about">About</a><div className="theme-picker" ref={themeMenuRef}><button className="theme-trigger" type="button" aria-haspopup="menu" aria-expanded={themeMenuOpen} aria-label={`Theme mode: ${theme}`} onClick={()=>setThemeMenuOpen(open=>!open)}><span className="theme-icon" aria-hidden="true">{theme==='system'?<Monitor size={15}/>:theme==='dark'?<Moon size={15}/>:<Sun size={15}/>}</span><span>{theme==='system'?'System':theme==='dark'?'Dark':'Light'}</span><ChevronDown size={13} aria-hidden="true"/></button>{themeMenuOpen&&<div className="theme-menu" role="menu" aria-label="Choose theme mode">{[['system','System',Monitor],['light','Light',Sun],['dark','Dark',Moon]].map(([value,label,Icon])=><button key={value} type="button" role="menuitemradio" aria-checked={theme===value} className={`theme-option ${theme===value?'selected':''}`} onClick={()=>{setTheme(value);setThemeMenuOpen(false)}}><Icon size={15}/><span>{label}</span>{theme===value&&<Check size={14} className="theme-check"/>}</button>)}</div>}</div></nav></header>
    <main>
      <section className="hero"><div className="hero-kicker"><Sparkles size={15}/> A calmer way to take control</div><h1>Passwords,<br/><span>securely yours.</span></h1><p>Create stronger passwords and understand your password security. Simple, customizable and private by design.</p><div className="tabs" id="generator" role="tablist"><button className={tab==='generate'?'active':''} role="tab" aria-selected={tab==='generate'} onClick={()=>setTab('generate')}><KeyRound size={17}/> Generate Password</button><button className={tab==='analyze'?'active':''} role="tab" aria-selected={tab==='analyze'} onClick={()=>setTab('analyze')}><Fingerprint size={17}/> Check Password</button></div></section>
      <AnimatePresence mode="wait"><motion.section className="workspace" key={tab} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-7}} transition={{duration:.2}}>
        {tab==='generate' ? <div className="tool-card"><div className="card-heading generator-heading"><div className="card-icon"><KeyRound size={20}/></div><div><h2>Password Generator</h2><p>Choose a strength target to create a password on this device.</p></div></div>
          {passwords.length>0&&<><div className="generated-tools"><button className="text-action" onClick={()=>setShowGenerated(!showGenerated)}>{showGenerated?<EyeOff size={14}/>:<Eye size={14}/>} {showGenerated?'Hide':'Show'} password</button><button className="text-action" onClick={()=>makePasswords()}><RotateCw size={14}/> Regenerate</button><button className="text-action" onClick={()=>setPasswords([])}><Trash2 size={14}/> Clear</button></div><div className="password-list">{passwords.map((value,i)=><div className="generated-row" key={`${i}-${value}`}><code>{showGenerated?value:'•'.repeat(value.length)}</code><button className="icon-action" onClick={()=>copy(value)} aria-label="Copy password"><Copy size={16}/></button></div>)}</div></>}
          <div className="preset-title"><span>Choose a strength target</span><small>Starting points you can customize</small></div><div className="presets">{Object.entries(presets).map(([name])=><button key={name} onClick={()=>applyPreset(name)} className={`preset ${preset===name?'chosen':''}`}><span>{name}</span></button>)}</div>
          {error&&<p className="error-note" role="alert">{error}</p>}<div className="generator-footer"><span><Activity size={15}/> {Math.floor(entropy)}-bit estimate</span><button className="primary-button" disabled={!preset} onClick={()=>makePasswords()}><RefreshCw size={16}/> Generate password</button></div>
        </div> : <div className="tool-card"><div className="card-heading analyzer-heading"><div className="card-icon"><Fingerprint size={20}/></div><div><h2>Password analyzer</h2><p>Review strength and find practical improvements.</p></div></div><label htmlFor="password" className="field-label analyzer-input-label">YOUR PASSWORD</label><div className="password-input analyzer-input"><input id="password" type={showInput?'text':'password'} value={input} onChange={e=>setInput(e.target.value)} autoComplete="new-password" spellCheck="false" placeholder="Type or paste a password"/><button className="icon-action" aria-label={showInput?'Hide password':'Show password'} onClick={()=>setShowInput(!showInput)}>{showInput?<EyeOff size={17}/>:<Eye size={17}/>}</button>{input&&<button className="icon-action" aria-label="Clear password" onClick={()=>{setInput('');setShowInput(false)}}><X size={17}/></button>}</div><div className="meter-wrap"><div className="circular-meter"><div className={`strength-ring ${result.label?.toLowerCase().replaceAll(' ','-')||'empty'}`} role="progressbar" aria-label="Estimated password strength" aria-valuemin={0} aria-valuemax={100} aria-valuenow={result.score}><svg viewBox="0 0 120 120" aria-hidden="true"><circle className="ring-track" cx="60" cy="60" r="50"/><motion.circle className="ring-progress" cx="60" cy="60" r="50" strokeDasharray="314.16" initial={false} animate={{strokeDashoffset:314.16-(result.score/100*314.16)}} transition={{duration:.45,ease:'easeOut'}}/></svg><div className="ring-center"><strong>{input?result.score:'—'}</strong><span>/ 100</span></div></div><div className="ring-caption"><span className="field-label">ESTIMATED STRENGTH</span><strong className={`strength-name ${result.label?.toLowerCase().replaceAll(' ','-')}`}>{result.label||'Waiting for input'}</strong>{input&&<p>Estimated entropy · {result.entropy} bits</p>}</div></div></div>
          {input&&<><div className="stats-grid"><div><small>Estimated entropy</small><strong>{result.entropy} bits</strong></div><div><small>Length</small><strong>{result.length} characters</strong></div><div><small>Character types</small><strong>{result.categories} of 4</strong></div></div><div className="diversity"><h3>Character diversity</h3><div className="diversity-list">{[['Uppercase',result.upper],['Lowercase',result.lower],['Numbers',result.number],['Symbols',result.symbol]].map(([label,ok])=><span className={ok?'present':''} key={label}>{ok?<Check size={13}/>:<X size={13}/>} {label}</span>)}</div></div><div className="alerts">{result.common&&<p><X size={15}/> Matches a locally bundled common password list.</p>}{result.sequence&&<p><X size={15}/> Contains a familiar sequence or keyboard pattern.</p>}{result.repeated&&<p><X size={15}/> Contains a run of repeated characters.</p>}{result.predictable&&!result.common&&!result.sequence&&!result.repeated&&<p><X size={15}/> May contain a predictable structure such as a date.</p>}</div><div className="recommendations"><h3>Recommendations</h3>{result.recommendations.map(text=><p key={text}><ArrowRight size={14}/>{text}</p>)}</div></>}
          {!input&&<p className="empty-hint">Your password is analyzed in memory in this browser tab. It is never transmitted or saved.</p>}
        </div>}
      </motion.section></AnimatePresence>
      <div className="privacy-banner"><span className="privacy-icon"><LockKeyhole size={18}/></span><div><strong>Your passwords never leave your device.</strong><p>Generation and analysis happen locally in your browser. Nothing is uploaded or stored.</p></div><span className="local-badge"><i/> PRIVATE BY DESIGN</span></div>
      <section className="benefits" id="about"><div className="section-intro"><span>MADE FOR EVERYDAY SECURITY</span><h2>Better passwords.<br/>Better digital habits.</h2></div><div className="benefit-grid">{[[KeyRound,'Stronger passwords','Generate passwords tailored to your requirements.'],[Activity,'Complete control','Customize length, complexity and character types.'],[Fingerprint,'Instant security insights','Understand password weaknesses at a glance.'],[LockKeyhole,'Privacy first','Your passwords stay on your device.']].map(([Icon,title,body])=><article className="benefit-card" key={title}><Icon size={20}/><h3>{title}</h3><p>{body}</p></article>)}</div></section>
      <section className="how-section"><div className="section-intro"><span>THREE SIMPLE STEPS</span><h2>Security that feels simple.</h2></div><div className="steps">{[['01','Choose your requirements','Set the length and character types that work for you.'],['02','Generate or analyze','Create a new password or check one locally.'],['03','Copy and take control','Use it for one account and keep it in a password manager.']].map(([n,title,body])=><article key={n}><span>{n}</span><h3>{title}</h3><p>{body}</p></article>)}</div></section>
      <section className="privacy-section"><div className="privacy-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="privacy-core"><LockKeyhole size={34}/><span>LOCAL</span></div></div><div><span className="section-label">BUILT AROUND YOUR PRIVACY</span><h2>Your passwords<br/>stay yours.</h2><p>TAALA creates and checks passwords directly in your browser. No uploads, no password storage, no password tracking, and no breach database claims.</p><ul><li><CheckCircle2/>Local password generation</li><li><CheckCircle2/>Local password analysis</li><li><CheckCircle2/>No password history or analytics</li></ul></div></section>
    </main>
    <footer className="footer"><a className="brand footer-brand" href="#top"><span className="brand-mark">त</span><span>TAALA<small>Passwords, securely yours.</small></span></a><nav><a href="#generator" onClick={()=>setTab('generate')}>Generator</a><a href="#generator" onClick={()=>setTab('analyze')}>Analyzer</a><a href="#about">How it works</a><a href="#about">Privacy</a></nav><span className="footer-credit">© {new Date().getFullYear()} · Built by <a href="https://iamsaching.vercel.app" target="_blank" rel="noreferrer">Sachin Gupta</a></span></footer>
    <AnimatePresence>{toast&&<motion.div className="toast" role="status" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}><CheckCircle2 size={17}/>{toast}</motion.div>}</AnimatePresence>
    <Analytics />
  </div>;
}
export default App;
