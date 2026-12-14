import { ArrowUp, Bot, Sparkles, WandSparkles } from 'lucide-react'

export function AIAssistant() {
  return (
    <aside className="sidebar assistant-panel">
      <div className="panel-heading"><span>AI ASSISTANT</span><span className="beta-tag">BETA</span></div>
      <div className="assistant-intro">
        <div className="assistant-orb"><Sparkles size={19} /></div>
        <h2>Make it yours.</h2>
        <p>Describe an edit and watch your model transform.</p>
      </div>
      <div className="suggestions-label">TRY SOMETHING LIKE</div>
      <div className="suggestion"><WandSparkles size={14} /><span>Make it look like polished chrome</span></div>
      <div className="suggestion"><WandSparkles size={14} /><span>Turn this into a low-poly style</span></div>
      <div className="suggestion"><WandSparkles size={14} /><span>Add a soft pastel color palette</span></div>
      <div className="assistant-spacer" />
      <div className="chat-notice"><Bot size={15} /><span>AI editing will be available in a future update.</span></div>
      <div className="prompt-box"><span>Describe an edit...</span><button type="button" disabled aria-label="Send prompt"><ArrowUp size={16} /></button></div>
      <div className="privacy-note">AI can make mistakes. Review changes before exporting.</div>
    </aside>
  )
}
