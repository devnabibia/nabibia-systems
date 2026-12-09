import { FormEvent, useState } from "react";
import { sendInquiry } from "./api";

const services = [
  { number: "01", title: "Fintech & payments", text: "Payment flows, wallet infrastructure and financial platforms built for reliability." },
  { number: "02", title: "Business systems", text: "Operations software that connects teams, data and day-to-day decisions." },
  { number: "03", title: "Web & mobile apps", text: "Thoughtful digital products designed around the people who use them." },
  { number: "04", title: "APIs & integrations", text: "Secure integrations that help your systems communicate and scale." },
];
const products = [
  { code: "PF", name: "PayFlow", type: "Fintech infrastructure", text: "Wallets, payments and transaction workflows.", href: "https://github.com/devnabibia/PayFlow" },
  { code: "IN", name: "Inventra", type: "Business operations", text: "Inventory, branch operations, sales and reporting.", href: "https://touch-in.vercel.app" },
  { code: "FU", name: "Fursa", type: "Opportunity platform", text: "A digital bridge connecting people and businesses to opportunities.", href: "https://github.com/devnabibia/Fursa" },
  { code: "FT", name: "Finance Tracker", type: "Personal finance", text: "A clear view of income, spending and financial progress.", href: "https://github.com/devnabibia/finance_tracker" },
];

export default function PublicSite() {
  const [form, setForm] = useState({ name: "", email: "", service: "web", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault(); setState("sending"); setFeedback("");
    try {
      const result = await sendInquiry(form);
      setFeedback(result.message); setState("done");
      setForm({ name: "", email: "", service: "web", message: "" });
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Unable to send your request."); setState("error");
    }
  }
  return <div className="public-site">
    <header className="site-nav"><a className="site-brand" href="#"><span className="site-mark">N</span><span>NABIBIA <b>SYSTEMS</b></span></a><nav><a href="#services">Services</a><a href="#products">Our work</a><a href="#about">About</a></nav><a className="site-nav-cta" href="#contact">Start a project <span>↗</span></a></header>
    <main>
      <section className="site-hero">
        <div className="hero-grid-lines"></div><div className="hero-copy"><span className="site-kicker"><i></i> SOFTWARE ENGINEERING STUDIO · NAIROBI, KENYA</span><h1>Engineering<br/><em>what’s next.</em></h1><p>We build dependable digital products, fintech infrastructure and business systems that turn ambitious ideas into working software.</p><div className="hero-actions"><a className="site-button" href="#contact">Let’s build together <span>↗</span></a><a className="site-text-link" href="#products">Explore our work <span>↓</span></a></div><div className="hero-foot"><span>01 / PRODUCT THINKING</span><span>02 / ENGINEERING</span><span>03 / REAL-WORLD IMPACT</span></div></div>
        <div className="hero-visual" aria-label="Abstract digital systems illustration"><div className="visual-orbit orbit-a"></div><div className="visual-orbit orbit-b"></div><div className="visual-core"><span>NS</span><small>BUILD / CONNECT / SCALE</small></div><div className="visual-tag tag-one"><i></i> FINTECH SYSTEMS</div><div className="visual-tag tag-two"><i></i> DIGITAL PRODUCTS</div><div className="visual-coordinate">01°17' S<br/>36°49' E</div><div className="visual-cross cross-one">+</div><div className="visual-cross cross-two">+</div></div>
      </section>
      <section className="site-strip"><span>BUILT FOR THE REAL WORLD</span><b>FINTECH</b><b>BUSINESS SYSTEMS</b><b>SAAS PRODUCTS</b><b>CUSTOM SOFTWARE</b></section>
      <section className="site-section services-section" id="services"><div className="section-intro"><span className="site-kicker">WHAT WE DO / 01</span><h2>Complex problems.<br/><em>Clear solutions.</em></h2><p>From first concept to production, we bring product thinking and engineering discipline to every build.</p></div><div className="service-list">{services.map(s=><article className="service-item" key={s.number}><span>{s.number}</span><div><h3>{s.title}</h3><p>{s.text}</p></div><b>↗</b></article>)}</div></section>
      <section className="site-section work-section" id="products"><div className="work-heading"><div><span className="site-kicker">SELECTED PRODUCTS / 02</span><h2>Built, shipped<br/><em>and evolving.</em></h2></div><p>We build our own products and platforms to solve practical problems across finance, operations and opportunity.</p></div><div className="work-grid">{products.map((p,i)=><a className="work-card" href={p.href} target="_blank" rel="noreferrer" key={p.code}><div className="work-card-top"><span>{p.code}</span><small>0{i+1} / PRODUCT</small><b>↗</b></div><div className="work-card-body"><span>{p.type}</span><h3>{p.name}</h3><p>{p.text}</p></div></a>)}</div></section>
      <section className="site-about" id="about"><div className="about-mark">N<span>.</span></div><div><span className="site-kicker">OUR APPROACH / 03</span><h2>Technology should<br/>move <em>business forward.</em></h2><p>Nabibia Systems is a software engineering company focused on building useful, resilient technology. We combine practical product understanding with thoughtful engineering to create systems people can depend on.</p><div className="about-points"><span>01 — Understand the problem</span><span>02 — Engineer with purpose</span><span>03 — Deliver for the long term</span></div></div></section>
      <section className="site-contact" id="contact"><div className="contact-copy"><span className="site-kicker">HAVE A CHALLENGE? / 04</span><h2>Let’s make<br/><em>something matter.</em></h2><p>Tell us what you’re working on. We’ll review your brief and get back to you.</p><div className="contact-meta"><span>NAIROBI, KENYA</span><span>WORKING EVERYWHERE</span></div></div><form className="site-form" onSubmit={submit}><div className="form-row"><label>Your name<input required minLength={2} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Full name"/></label><label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@company.com"/></label></div><label>What do you need?<select value={form.service} onChange={e=>setForm({...form,service:e.target.value})}><option value="web">Web applications</option><option value="mobile">Mobile apps</option><option value="api">APIs and integrations</option><option value="design">Product design</option><option value="maintenance">Maintenance and support</option></select></label><label>Tell us about the project<textarea required minLength={10} rows={4} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="What are you trying to build or solve?"/></label><button className="site-button" disabled={state==="sending"}>{state==="sending"?"Sending request…":"Send project inquiry"} <span>↗</span></button>{state!=="idle"&&<p className={state==="error"?"site-error":"site-feedback"}>{feedback}</p>}</form></section>
    </main>
    <footer className="site-footer"><a className="site-brand" href="#"><span className="site-mark">N</span><span>NABIBIA <b>SYSTEMS</b></span></a><span>© {new Date().getFullYear()} NABIBIA SYSTEMS. ENGINEERING WHAT’S NEXT.</span><a href="/admin">Team access ↗</a></footer>
  </div>;
}
