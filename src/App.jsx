import { useState, useRef, useEffect } from "react";

const COLORS = {
  green: "#1a6b4a",
  teal: "#2c9e70",
  mint: "#e6f4ef",
  soft: "#f4faf7",
  dark: "#0f2e1f",
  muted: "#6b8c7c",
  border: "#c6ddd5",
  white: "#ffffff",
};

const SYSTEM_PROMPT = `You are the Jarurat Care AI assistant — a helpful, warm, and concise support bot for a healthcare NGO.

Jarurat Care is an Indian non-profit (NGO) that provides:
- Free patient support: medical consultations, medicine assistance, ambulance coordination, mental health support, hospital navigation, financial aid for treatment
- Volunteer programs: anyone can register, flexible hours, remote options available
- Operations in 18 cities: Delhi, Agra, Lucknow, Kanpur, Jaipur, Mumbai, Pune, Hyderabad and more
- All services are 100% free for patients
- Normal requests handled in 48 hours, urgent in 24 hours, emergencies via helpline 1800-XXX-XXXX
- Documents needed: Aadhaar/Voter ID, medical prescription, income proof for financial aid
- Registration is done via the web form on this page

Keep answers short (3-5 lines), warm and helpful. Use simple English with occasional Hindi words (Namaste, dhanyavaad, ji). If emergency, tell them to call emergency services immediately.`;

/* ─── STYLES ─── */
const injectStyles = () => {
  if (document.getElementById("jc-styles")) return;
  const s = document.createElement("style");
  s.id = "jc-styles";
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;1,600&family=Nunito:wght@300;400;500;600;700&display=swap');
    .jc-root * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Nunito', sans-serif; }
    .jc-root { min-height: 100vh; background: #f4faf7; color: #0f2e1f; }
    .jc-serif { font-family: 'Playfair Display', serif !important; }

    /* NAV */
    .jc-nav {
      position: sticky; top: 0; z-index: 100;
      background: rgba(255,255,255,0.93); backdrop-filter: blur(14px);
      border-bottom: 1px solid #c6ddd5;
      padding: 0 2.5rem; display: flex; align-items: center; justify-content: space-between;
      height: 66px;
    }
    .jc-logo { display: flex; align-items: center; gap: 10px; }
    .jc-logo-icon {
      width: 38px; height: 38px; background: #1a6b4a; border-radius: 10px;
      display: grid; place-items: center; font-size: 19px;
    }
    .jc-logo-text { font-family: 'Playfair Display', serif; font-size: 1.3rem; color: #1a6b4a; }
    .jc-nav-links { display: flex; gap: 2rem; }
    .jc-nav-links a { text-decoration: none; color: #6b8c7c; font-size: 0.88rem; font-weight: 600; transition: color .2s; }
    .jc-nav-links a:hover { color: #1a6b4a; }
    .jc-nav-btn {
      background: #1a6b4a; color: #fff; border: none; padding: 9px 22px;
      border-radius: 9px; font-family: 'Nunito', sans-serif; font-weight: 700;
      font-size: 0.88rem; cursor: pointer; transition: background .2s;
    }
    .jc-nav-btn:hover { background: #2c9e70; }

    /* HERO */
    .jc-hero {
      max-width: 1100px; margin: 0 auto;
      padding: 70px 2rem 50px;
      display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center;
    }
    .jc-badge {
      display: inline-flex; align-items: center; gap: 7px;
      background: #e6f4ef; border: 1px solid #c6ddd5;
      color: #1a6b4a; padding: 5px 14px; border-radius: 999px;
      font-size: 0.78rem; font-weight: 700; margin-bottom: 18px;
    }
    .jc-hero-h1 { font-family: 'Playfair Display', serif; font-size: clamp(2rem,4vw,3.1rem); line-height: 1.15; margin-bottom: 16px; }
    .jc-hero-h1 em { color: #1a6b4a; font-style: italic; }
    .jc-hero-p { font-size: 1rem; color: #6b8c7c; line-height: 1.75; margin-bottom: 28px; }
    .jc-stats { display: flex; gap: 2.5rem; }
    .jc-stat-num { font-family: 'Playfair Display', serif; font-size: 2rem; color: #1a6b4a; }
    .jc-stat-label { font-size: 0.76rem; color: #6b8c7c; margin-top: 2px; font-weight: 600; }
    .jc-hero-card {
      background: linear-gradient(135deg, #1a6b4a 0%, #2c9e70 100%);
      border-radius: 22px; padding: 38px 32px; color: white; position: relative; overflow: hidden;
    }
    .jc-hero-card::before {
      content: ''; position: absolute; top: -50px; right: -50px;
      width: 200px; height: 200px; background: rgba(255,255,255,0.07); border-radius: 50%;
    }
    .jc-hero-card h3 { font-family: 'Playfair Display', serif; font-size: 1.55rem; margin-bottom: 8px; }
    .jc-hero-card p { font-size: 0.88rem; opacity: .85; margin-bottom: 22px; line-height: 1.6; }
    .jc-features { list-style: none; }
    .jc-features li { display: flex; align-items: center; gap: 10px; font-size: 0.86rem; margin-bottom: 11px; opacity: .92; }
    .jc-features li::before {
      content: '✓'; background: rgba(255,255,255,0.18); width: 22px; height: 22px;
      border-radius: 50%; display: grid; place-items: center; font-size: .75rem; flex-shrink: 0;
    }

    /* SECTION */
    .jc-section { max-width: 1100px; margin: 0 auto; padding: 60px 2rem; }
    .jc-section-h { font-family: 'Playfair Display', serif; font-size: 1.9rem; margin-bottom: 6px; }
    .jc-section-sub { color: #6b8c7c; font-size: 0.93rem; margin-bottom: 36px; }

    /* TABS */
    .jc-tabs { display: flex; gap: 10px; margin-bottom: 28px; flex-wrap: wrap; }
    .jc-tab {
      padding: 10px 22px; border-radius: 10px; border: 1.5px solid #c6ddd5;
      background: white; color: #6b8c7c; font-family: 'Nunito', sans-serif;
      font-size: 0.86rem; font-weight: 700; cursor: pointer; transition: all .2s;
    }
    .jc-tab.active { background: #1a6b4a; color: white; border-color: #1a6b4a; }
    .jc-tab:hover:not(.active) { border-color: #1a6b4a; color: #1a6b4a; }

    /* FORM CARD */
    .jc-card {
      background: white; border-radius: 20px; border: 1px solid #c6ddd5;
      padding: 38px; box-shadow: 0 4px 24px rgba(26,107,74,.09);
    }
    .jc-card-h { font-family: 'Playfair Display', serif; font-size: 1.4rem; margin-bottom: 24px; }
    .jc-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
    .jc-fg { display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px; }
    .jc-fg label { font-size: 0.83rem; font-weight: 700; color: #0f2e1f; }
    .jc-fg input, .jc-fg select, .jc-fg textarea {
      padding: 12px 14px; border-radius: 10px; border: 1.5px solid #c6ddd5;
      font-family: 'Nunito', sans-serif; font-size: 0.9rem; color: #0f2e1f;
      background: #f4faf7; transition: border-color .2s, box-shadow .2s; outline: none;
    }
    .jc-fg input:focus, .jc-fg select:focus, .jc-fg textarea:focus {
      border-color: #1a6b4a; box-shadow: 0 0 0 3px rgba(26,107,74,.1); background: white;
    }
    .jc-fg textarea { resize: vertical; min-height: 100px; }
    .jc-submit-btn {
      width: 100%; padding: 14px; background: #1a6b4a; color: white;
      border: none; border-radius: 12px; font-family: 'Nunito', sans-serif;
      font-size: 1rem; font-weight: 700; cursor: pointer; transition: all .2s;
    }
    .jc-submit-btn:hover { background: #2c9e70; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(26,107,74,.25); }
    .jc-submit-btn:disabled { opacity: .7; cursor: not-allowed; transform: none; }
    .jc-success {
      background: #e6f4ef; border: 1.5px solid #2c9e70; border-radius: 12px;
      padding: 18px 22px; color: #1a6b4a; font-weight: 600; margin-top: 18px;
      display: flex; align-items: flex-start; gap: 10px; font-size: 0.9rem; line-height: 1.5;
    }

    /* CHATBOT */
    .jc-chat-wrap {
      background: white; border-radius: 20px; border: 1px solid #c6ddd5;
      box-shadow: 0 4px 24px rgba(26,107,74,.09);
      display: flex; flex-direction: column; height: 560px; overflow: hidden;
    }
    .jc-chat-header {
      background: #1a6b4a; padding: 18px 22px;
      display: flex; align-items: center; gap: 14px; color: white;
    }
    .jc-chat-avatar {
      width: 42px; height: 42px; background: rgba(255,255,255,.2);
      border-radius: 50%; display: grid; place-items: center; font-size: 20px;
    }
    .jc-chat-title { font-weight: 700; font-size: 1rem; }
    .jc-chat-sub { font-size: 0.76rem; opacity: .8; }
    .jc-online {
      margin-left: auto; display: flex; align-items: center; gap: 6px;
      font-size: 0.75rem; opacity: .9;
    }
    .jc-online::before {
      content: ''; width: 8px; height: 8px; background: #7fff9a;
      border-radius: 50%; display: block; animation: jcPulse 2s infinite;
    }
    @keyframes jcPulse { 0%,100%{opacity:1} 50%{opacity:.35} }

    .jc-messages {
      flex: 1; overflow-y: auto; padding: 18px;
      display: flex; flex-direction: column; gap: 13px;
      background: #f0faf5;
    }
    .jc-messages::-webkit-scrollbar { width: 4px; }
    .jc-messages::-webkit-scrollbar-thumb { background: #c6ddd5; border-radius: 4px; }

    .jc-bubble {
      max-width: 80%; padding: 12px 16px; border-radius: 16px;
      line-height: 1.6; font-size: 0.88rem;
      animation: jcFadeUp .3s ease;
    }
    @keyframes jcFadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
    .jc-bubble.user {
      align-self: flex-end; background: #1a6b4a; color: white;
      border-bottom-right-radius: 4px;
    }
    .jc-bubble.ai {
      align-self: flex-start; background: white; color: #0f2e1f;
      border: 1px solid #c6ddd5; border-bottom-left-radius: 4px;
    }
    .jc-bubble-name { font-size: 0.7rem; font-weight: 700; color: #6b8c7c; margin-bottom: 4px; }

    .jc-typing {
      align-self: flex-start; background: white; border: 1px solid #c6ddd5;
      border-radius: 16px; border-bottom-left-radius: 4px;
      padding: 12px 18px; display: flex; gap: 4px; align-items: center;
    }
    .jc-dot {
      width: 7px; height: 7px; background: #6b8c7c; border-radius: 50%;
      animation: jcBounce 1.2s infinite;
    }
    .jc-dot:nth-child(2){animation-delay:.2s} .jc-dot:nth-child(3){animation-delay:.4s}
    @keyframes jcBounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }

    .jc-quick-btns { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 18px 10px; }
    .jc-q-btn {
      padding: 6px 14px; border: 1.5px solid #c6ddd5; background: white;
      border-radius: 999px; font-family: 'Nunito', sans-serif; font-size: 0.76rem;
      color: #1a6b4a; font-weight: 600; cursor: pointer; transition: all .2s;
    }
    .jc-q-btn:hover { background: #e6f4ef; border-color: #1a6b4a; }

    .jc-input-area {
      padding: 14px 18px; border-top: 1px solid #c6ddd5;
      display: flex; gap: 10px; background: white;
    }
    .jc-chat-input {
      flex: 1; padding: 11px 16px; border-radius: 10px;
      border: 1.5px solid #c6ddd5; font-family: 'Nunito', sans-serif;
      font-size: 0.9rem; outline: none; transition: border-color .2s;
    }
    .jc-chat-input:focus { border-color: #1a6b4a; }
    .jc-send-btn {
      padding: 11px 20px; background: #1a6b4a; color: white;
      border: none; border-radius: 10px; cursor: pointer; font-size: 1.1rem;
      transition: all .2s;
    }
    .jc-send-btn:hover { background: #2c9e70; }

    /* FAQ */
    .jc-faq-section {
      background: #e6f4ef; border-radius: 22px;
      margin: 0 2rem 60px; padding: 50px 2rem;
    }
    .jc-faq-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .jc-faq-item {
      background: white; border: 1px solid #c6ddd5; border-radius: 14px;
      padding: 20px 22px; cursor: default; transition: all .2s;
    }
    .jc-faq-item:hover { border-color: #1a6b4a; box-shadow: 0 4px 16px rgba(26,107,74,.1); }
    .jc-faq-q { font-weight: 700; font-size: 0.88rem; margin-bottom: 7px; }
    .jc-faq-a { font-size: 0.83rem; color: #6b8c7c; line-height: 1.65; }

    /* FOOTER */
    .jc-footer {
      background: #0f2e1f; color: rgba(255,255,255,.55);
      text-align: center; padding: 28px 2rem; font-size: 0.8rem;
    }
    .jc-footer strong { color: white; }

    @media(max-width:768px){
      .jc-hero { grid-template-columns: 1fr; gap: 30px; padding: 40px 1.5rem 30px; }
      .jc-hero-card { display: none; }
      .jc-form-row { grid-template-columns: 1fr; }
      .jc-faq-grid { grid-template-columns: 1fr; }
      .jc-nav-links { display: none; }
      .jc-faq-section { margin: 0 1rem 40px; }
    }
  `;
  document.head.appendChild(s);
};

/* ─── COMPONENTS ─── */

function FormField({ label, children }) {
  return (
    <div className="jc-fg">
      <label>{label}</label>
      {children}
    </div>
  );
}

function PatientForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name:"", phone:"", age:"", city:"", type:"", desc:"", urgency:"Normal (within 48 hours)" });

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => { setLoading(false); setSubmitted(true); }, 1200);
  };

  if (submitted) return (
    <div className="jc-card">
      <div className="jc-success">
        <span style={{fontSize:"1.4rem"}}>✅</span>
        <div>
          <div>Support request received, {form.name}!</div>
          <div style={{fontWeight:400,marginTop:4,fontSize:"0.85rem"}}>Our team will contact you at <strong>{form.phone}</strong> within 24 hours. For emergencies, call <strong>1800-XXX-XXXX</strong>.</div>
        </div>
      </div>
      <button className="jc-submit-btn" style={{marginTop:16}} onClick={() => setSubmitted(false)}>Submit Another Request</button>
    </div>
  );

  return (
    <div className="jc-card">
      <div className="jc-card-h jc-serif">Patient Support Request</div>
      <form onSubmit={submit}>
        <div className="jc-form-row">
          <FormField label="Full Name *"><input name="name" value={form.name} onChange={handle} placeholder="Ramesh Kumar" required /></FormField>
          <FormField label="Phone Number *"><input name="phone" value={form.phone} onChange={handle} placeholder="+91 98765 43210" required /></FormField>
        </div>
        <div className="jc-form-row">
          <FormField label="Age"><input name="age" value={form.age} onChange={handle} type="number" placeholder="35" /></FormField>
          <FormField label="City *"><input name="city" value={form.city} onChange={handle} placeholder="Agra, Delhi, Lucknow…" required /></FormField>
        </div>
        <FormField label="Type of Support Needed *">
          <select name="type" value={form.type} onChange={handle} required>
            <option value="">Select support type</option>
            {["Medical Consultation","Medicine Assistance","Ambulance Coordination","Mental Health Support","Hospital Navigation Help","Financial Aid for Treatment","Other"].map(o => <option key={o}>{o}</option>)}
          </select>
        </FormField>
        <FormField label="Brief Description of Need">
          <textarea name="desc" value={form.desc} onChange={handle} placeholder="Describe your situation briefly so we can connect you with the right support…" />
        </FormField>
        <FormField label="Urgency Level">
          <select name="urgency" value={form.urgency} onChange={handle}>
            <option>Normal (within 48 hours)</option>
            <option>Urgent (within 24 hours)</option>
            <option>Emergency (immediate)</option>
          </select>
        </FormField>
        <button className="jc-submit-btn" type="submit" disabled={loading}>
          {loading ? "Submitting…" : "Submit Support Request ➜"}
        </button>
      </form>
    </div>
  );
}

function VolunteerForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name:"", email:"", phone:"", city:"", bg:"Medical Professional (Doctor/Nurse)", skills:"", avail:"Weekends only", hours:"1–5 hours" });
  const handle = (e) => setForm(f => ({...f, [e.target.name]: e.target.value}));
  const submit = (e) => { e.preventDefault(); setLoading(true); setTimeout(() => { setLoading(false); setSubmitted(true); }, 1200); };

  if (submitted) return (
    <div className="jc-card">
      <div className="jc-success">
        <span style={{fontSize:"1.4rem"}}>🎉</span>
        <div>
          <div>Thank you for volunteering, {form.name}! You are a hero.</div>
          <div style={{fontWeight:400,marginTop:4,fontSize:"0.85rem"}}>We'll reach out to <strong>{form.email}</strong> within 2–3 days to complete your onboarding. Dhanyavaad! 🙏</div>
        </div>
      </div>
      <button className="jc-submit-btn" style={{marginTop:16}} onClick={() => setSubmitted(false)}>Register Another</button>
    </div>
  );

  return (
    <div className="jc-card">
      <div className="jc-card-h jc-serif">Volunteer Registration</div>
      <form onSubmit={submit}>
        <div className="jc-form-row">
          <FormField label="Full Name *"><input name="name" value={form.name} onChange={handle} placeholder="Priya Sharma" required /></FormField>
          <FormField label="Email *"><input name="email" value={form.email} onChange={handle} type="email" placeholder="priya@email.com" required /></FormField>
        </div>
        <div className="jc-form-row">
          <FormField label="Phone"><input name="phone" value={form.phone} onChange={handle} placeholder="+91 XXXXX XXXXX" /></FormField>
          <FormField label="City *"><input name="city" value={form.city} onChange={handle} placeholder="Your city" required /></FormField>
        </div>
        <FormField label="Professional Background">
          <select name="bg" value={form.bg} onChange={handle}>
            {["Medical Professional (Doctor/Nurse)","Paramedic / EMT","Social Worker","Student","IT / Technology","Other"].map(o => <option key={o}>{o}</option>)}
          </select>
        </FormField>
        <FormField label="Skills / Areas you can help with">
          <textarea name="skills" value={form.skills} onChange={handle} placeholder="e.g. patient counselling, medicine delivery, data entry, fundraising…" />
        </FormField>
        <div className="jc-form-row">
          <FormField label="Availability">
            <select name="avail" value={form.avail} onChange={handle}>
              {["Weekends only","Weekdays only","Flexible / Anytime","Remote only"].map(o => <option key={o}>{o}</option>)}
            </select>
          </FormField>
          <FormField label="Hours per week">
            <select name="hours" value={form.hours} onChange={handle}>
              {["1–5 hours","5–10 hours","10–20 hours","Full-time"].map(o => <option key={o}>{o}</option>)}
            </select>
          </FormField>
        </div>
        <button className="jc-submit-btn" type="submit" disabled={loading}>{loading ? "Registering…" : "Register as Volunteer 🤝"}</button>
      </form>
    </div>
  );
}

function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name:"", email:"", subject:"Partnership / Collaboration", message:"" });
  const handle = (e) => setForm(f => ({...f, [e.target.name]: e.target.value}));
  const submit = (e) => { e.preventDefault(); setLoading(true); setTimeout(() => { setLoading(false); setSubmitted(true); }, 1100); };

  if (submitted) return (
    <div className="jc-card">
      <div className="jc-success">
        <span style={{fontSize:"1.4rem"}}>✉️</span>
        <div>
          <div>Message sent successfully!</div>
          <div style={{fontWeight:400,marginTop:4,fontSize:"0.85rem"}}>We typically respond to <strong>{form.email}</strong> within 1–2 business days. Thank you for reaching out!</div>
        </div>
      </div>
      <button className="jc-submit-btn" style={{marginTop:16}} onClick={() => setSubmitted(false)}>Send Another</button>
    </div>
  );

  return (
    <div className="jc-card">
      <div className="jc-card-h jc-serif">Get in Touch</div>
      <form onSubmit={submit}>
        <div className="jc-form-row">
          <FormField label="Name *"><input name="name" value={form.name} onChange={handle} placeholder="Your name" required /></FormField>
          <FormField label="Email *"><input name="email" value={form.email} onChange={handle} type="email" placeholder="your@email.com" required /></FormField>
        </div>
        <FormField label="Subject">
          <select name="subject" value={form.subject} onChange={handle}>
            {["Partnership / Collaboration","Media Inquiry","Donation / Funding","General Query","Feedback / Suggestion"].map(o => <option key={o}>{o}</option>)}
          </select>
        </FormField>
        <FormField label="Message *">
          <textarea name="message" value={form.message} onChange={handle} placeholder="Write your message here…" style={{minHeight:140}} required />
        </FormField>
        <button className="jc-submit-btn" type="submit" disabled={loading}>{loading ? "Sending…" : "Send Message ✉️"}</button>
      </form>
    </div>
  );
}

function Chatbot() {
  const [messages, setMessages] = useState([
    { role:"ai", text:"Namaste! 🙏 I'm the Jarurat Care AI assistant. I can help you with patient support services, volunteer programs, registration process, documents needed, and general healthcare FAQs.\n\nWhat would you like to know?" }
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, typing]);

  const send = async (text) => {
    const q = text || input.trim();
    if (!q) return;
    setInput("");
    setMessages(m => [...m, { role:"user", text: q }]);
    setTyping(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system: SYSTEM_PROMPT,
          messages:[{ role:"user", content: q }]
        })
      });
      const data = await res.json();
      const reply = data?.content?.[0]?.text || "Sorry, I had trouble with that. Please try again!";
      setTyping(false);
      setMessages(m => [...m, { role:"ai", text: reply }]);
    } catch {
      setTyping(false);
      setMessages(m => [...m, { role:"ai", text:"Oops! Connection issue. Please try again or use our contact form. 🙏" }]);
    }
  };

  const quickBtns = [
    { label:"📋 Patient registration", q:"How do I register for patient support?" },
    { label:"🤝 Become volunteer", q:"How can I become a volunteer?" },
    { label:"💰 Is it free?", q:"Is the service completely free?" },
    { label:"📍 Cities covered", q:"Which cities do you operate in?" },
    { label:"💊 Medicine help", q:"How do you help patients with medicines?" },
  ];

  return (
    <div className="jc-chat-wrap">
      <div className="jc-chat-header">
        <div className="jc-chat-avatar">🤖</div>
        <div>
          <div className="jc-chat-title">Jarurat Care Assistant</div>
          <div className="jc-chat-sub">AI-powered Support Bot</div>
        </div>
        <div className="jc-online">Online</div>
      </div>

      <div className="jc-messages">
        {messages.map((m, i) => (
          <div key={i} className={`jc-bubble ${m.role}`}>
            {m.role === "ai" && <div className="jc-bubble-name">Jarurat AI</div>}
            {m.text.split("\n").map((line, j) => <span key={j}>{line}{j < m.text.split("\n").length - 1 && <br/>}</span>)}
          </div>
        ))}
        {typing && (
          <div className="jc-typing">
            <div className="jc-dot" /><div className="jc-dot" /><div className="jc-dot" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="jc-quick-btns">
        {quickBtns.map(b => (
          <button key={b.q} className="jc-q-btn" onClick={() => send(b.q)}>{b.label}</button>
        ))}
      </div>

      <div className="jc-input-area">
        <input
          className="jc-chat-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Type your question here…"
        />
        <button className="jc-send-btn" onClick={() => send()}>➤</button>
      </div>
    </div>
  );
}

/* ─── MAIN APP ─── */
export default function JaruratCare() {
  injectStyles();
  const [tab, setTab] = useState("patient");

  const tabs = [
    { id:"patient", label:"🩺 Patient Support" },
    { id:"volunteer", label:"🤝 Volunteer" },
    { id:"contact", label:"📬 Contact" },
    { id:"chat", label:"🤖 AI Assistant" },
  ];

  const faqs = [
    { q:"Who can apply for patient support?", a:"Any individual in need of medical assistance can apply. We prioritise those from low-income backgrounds and underserved communities." },
    { q:"Is there any cost involved?", a:"All our core services are completely free. We are an NGO funded by donations, committed to barrier-free healthcare access." },
    { q:"How quickly will I receive help?", a:"Normal requests within 48 hours. Urgent cases within 24 hours. For emergencies call our helpline directly." },
    { q:"Can I volunteer part-time?", a:"Absolutely! Even 1–2 hours a week makes a difference. Remote and flexible volunteering options are available." },
    { q:"What documents are needed?", a:"A government ID (Aadhaar/Voter ID), recent medical prescription, and income proof if applying for financial aid." },
    { q:"Which cities do you cover?", a:"18 cities including Delhi, Agra, Lucknow, Kanpur, Jaipur, Mumbai, Pune, Hyderabad and more — growing rapidly!" },
  ];

  return (
    <div className="jc-root">
      {/* NAV */}
      <nav className="jc-nav">
        <div className="jc-logo">
          <div className="jc-logo-icon">🏥</div>
          <span className="jc-logo-text">Jarurat Care</span>
        </div>
        <div className="jc-nav-links">
          <a href="#support">Support</a>
          <a href="#volunteer">Volunteer</a>
          <a href="#faq">FAQ</a>
        </div>
        <button className="jc-nav-btn">Get Help Now</button>
      </nav>

      {/* HERO */}
      <div className="jc-hero">
        <div>
          <div className="jc-badge">🌿 NGO Healthcare Support Platform</div>
          <h1 className="jc-hero-h1">Healthcare <em>access for all,</em> no one left behind.</h1>
          <p className="jc-hero-p">make this haealthcare website</p>
          <div className="jc-stats">
            {[["2,400+","Patients Helped"],["800+","Volunteers"],["18","Cities Active"]].map(([n,l]) => (
              <div key={l}>
                <div className="jc-stat-num">{n}</div>
                <div className="jc-stat-label">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="jc-hero-card">
          <h3>Our Promise</h3>
          <p>Every person deserves dignified healthcare, regardless of their ability to pay.</p>
          <ul className="jc-features">
            {["Free patient support & counselling","Volunteer matching & training","Medicine & ambulance coordination","24/7 AI-powered FAQ assistance","100% transparent NGO operations"].map(f => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* FORMS */}
      <div className="jc-section" id="support">
        <div className="jc-section-h jc-serif">How can we help you?</div>
        <div className="jc-section-sub">Fill a support request, register as a volunteer, or chat with our AI assistant.</div>

        <div className="jc-tabs">
          {tabs.map(t => (
            <button key={t.id} className={`jc-tab${tab === t.id ? " active" : ""}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === "patient" && <PatientForm />}
        {tab === "volunteer" && <VolunteerForm />}
        {tab === "contact" && <ContactForm />}
        {tab === "chat" && <Chatbot />}
      </div>

      {/* FAQ */}
      <div className="jc-faq-section" id="faq">
        <div style={{maxWidth:1100,margin:"0 auto"}}>
          <div className="jc-section-h jc-serif">Frequently Asked Questions</div>
          <div className="jc-section-sub">Quick answers to the most common questions about Jarurat Care.</div>
          <div className="jc-faq-grid">
            {faqs.map(f => (
              <div key={f.q} className="jc-faq-item">
                <div className="jc-faq-q">{f.q}</div>
                <div className="jc-faq-a">{f.a}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="jc-footer">
        <strong>healthcare</strong> — Because everyone deserves care. &nbsp;|&nbsp;
        Built for Full Stack Developer &nbsp;|&nbsp;
        <strong>Stack:</strong>
      </footer>
    </div>
  );
}