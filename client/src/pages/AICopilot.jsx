import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Cpu, Sparkles } from 'lucide-react';
import { COPILOT_SUGGESTIONS, COPILOT_RESPONSES } from '../data/sampleData';

function parseMarkdown(text) {
  const parts = text.split('\n');
  return parts.map((line, i) => {
    if (line.startsWith('• ')) {
      return <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 2 }}><span style={{ color: 'var(--cvd-gold)', flexShrink: 0 }}>•</span><span>{formatBold(line.slice(2))}</span></div>;
    }
    if (line.match(/^\d+\./)) {
      const [num, ...rest] = line.split('. ');
      return <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 4 }}><span style={{ color: 'var(--cvd-gold)', fontWeight: 700, flexShrink: 0, minWidth: 16 }}>{num}.</span><span>{formatBold(rest.join('. '))}</span></div>;
    }
    if (line === '') return <div key={i} style={{ height: 6 }} />;
    return <div key={i}>{formatBold(line)}</div>;
  });
}

function formatBold(text) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((p, i) => i % 2 === 1 ? <strong key={i} style={{ color: 'var(--cvd-charcoal)', fontWeight: 600 }}>{p}</strong> : p);
}

export default function AICopilot() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hello, I'm Watt Copilot — your intelligent operations assistant.\n\nI can analyse reactor performance, identify energy inefficiencies, predict maintenance requirements, and provide actionable recommendations across your entire CVD fleet.\n\nWhat would you like to explore today?",
    },
  ]);
  const [input, setInput]   = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = (text) => {
    if (!text.trim() || loading) return;
    const q = text.trim();
    setMessages(m => [...m, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);
    setTimeout(() => {
      const found = Object.keys(COPILOT_RESPONSES).find(k => q.toLowerCase().includes(k.toLowerCase().split(' ')[0]));
      const answer = found ? COPILOT_RESPONSES[found] : `I've analysed the query: "${q}"\n\nBased on current fleet telemetry, all active reactors are within normal operating parameters. PL1-SEC1-CVD07 continues to lead efficiency metrics at 93.4%.\n\nFor more specific analysis, try asking about energy consumption, maintenance schedules, or production efficiency.`;
      setMessages(m => [...m, { role: 'assistant', text: answer }]);
      setLoading(false);
    }, 900 + Math.random() * 600);
  };

  return (
    <div className="page page-fill">
      <header className="page-header" style={{ marginBottom: 20 }}>
        <div>
          <p className="eyebrow">Natural language AI</p>
          <h2 className="page-title" style={{ marginTop: 8 }}>AI Copilot</h2>
          <p className="page-description">Ask anything about your reactors, energy, production, or maintenance in plain English.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--status-green)', display: 'block' }} />
          <span style={{ fontSize: 12, color: 'var(--cvd-muted)' }}>AI engine online</span>
        </div>
      </header>

      <div style={{ display: 'flex', gap: 20, flex: 1, minHeight: 0 }} className="flex-col lg:flex-row">
        {/* Chat area */}
        <div className="panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 340, overflow: 'hidden' }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                {/* Avatar */}
                <div style={{
                  width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                  background: msg.role === 'assistant' ? 'var(--cvd-charcoal)' : 'var(--cvd-ivory)',
                  border: '1px solid var(--cvd-border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {msg.role === 'assistant'
                    ? <Cpu style={{ width: 14, height: 14, color: 'var(--cvd-gold)' }} strokeWidth={1.5} />
                    : <User style={{ width: 13, height: 13, color: 'var(--cvd-muted)' }} strokeWidth={1.5} />
                  }
                </div>

                {/* Bubble */}
                <div style={{
                  maxWidth: '76%',
                  padding: '12px 15px',
                  borderRadius: msg.role === 'user' ? '12px 4px 12px 12px' : '4px 12px 12px 12px',
                  background: msg.role === 'user' ? 'var(--cvd-charcoal)' : 'var(--cvd-paper)',
                  border: msg.role === 'user' ? 'none' : '1px solid var(--cvd-border)',
                  fontSize: 13,
                  lineHeight: 1.55,
                  color: msg.role === 'user' ? 'var(--cvd-bg)' : 'var(--cvd-charcoal)',
                  letterSpacing: '-0.01em',
                }}>
                  {msg.role === 'assistant' ? parseMarkdown(msg.text) : msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--cvd-charcoal)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Cpu style={{ width: 14, height: 14, color: 'var(--cvd-gold)' }} strokeWidth={1.5} />
                </div>
                <div style={{ padding: '12px 16px', background: 'var(--cvd-paper)', border: '1px solid var(--cvd-border)', borderRadius: '4px 12px 12px 12px', display: 'flex', gap: 5, alignItems: 'center' }}>
                  {[0, 1, 2].map(d => (
                    <span key={d} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--cvd-muted)', display: 'block', animation: `bounce 1s ${d * 0.2}s infinite alternate` }} />
                  ))}
                  <style>{`@keyframes bounce{from{opacity:.3;transform:translateY(0)}to{opacity:1;transform:translateY(-4px)}}`}</style>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input bar */}
          <div style={{ borderTop: '1px solid var(--cvd-border)', padding: '12px 16px', display: 'flex', gap: 10, flexShrink: 0 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send(input)}
              placeholder="Ask about energy, production, maintenance, or quality…"
              style={{
                flex: 1, border: '1px solid var(--cvd-border)', background: 'var(--cvd-paper)',
                borderRadius: 8, padding: '9px 13px', fontSize: 13, color: 'var(--cvd-charcoal)',
                outline: 'none', letterSpacing: '-0.01em',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--cvd-charcoal)'}
              onBlur={e => e.target.style.borderColor = 'var(--cvd-border)'}
            />
            <button
              onClick={() => send(input)}
              disabled={!input.trim() || loading}
              className="button-primary"
              style={{ padding: '9px 14px', borderRadius: 8 }}
            >
              <Send style={{ width: 14, height: 14 }} />
            </button>
          </div>
        </div>

        {/* Suggestion chips */}
        <div style={{ width: 240, flexShrink: 0 }} className="w-full lg:w-[240px]">
          <div className="panel" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 14 }}>
              <Sparkles style={{ width: 13, height: 13, color: 'var(--cvd-gold)' }} />
              <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cvd-muted)' }}>Suggested questions</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {COPILOT_SUGGESTIONS.map((s, i) => (
                <button key={i} onClick={() => send(s)} style={{
                  padding: '9px 12px', borderRadius: 8, fontSize: 12,
                  border: '1px solid var(--cvd-border)', background: 'var(--cvd-paper)',
                  color: 'var(--cvd-charcoal)', cursor: 'pointer', textAlign: 'left',
                  lineHeight: 1.4, letterSpacing: '-0.01em', transition: 'background 0.1s',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--cvd-ivory)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--cvd-paper)'}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
