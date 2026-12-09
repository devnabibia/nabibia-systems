import { FormEvent, useEffect, useMemo, useState } from "react";
import { getServices, sendInquiry, Service } from "./api";

const products = [
  { name: "PayFlow", type: "Fintech infrastructure", description: "Wallets, payments and transaction workflows designed for dependable digital finance.", href: "https://github.com/devnabibia/PayFlow" },
  { name: "TouchIn / Inventra", type: "Business operations", description: "Inventory, branch operations, sales and reporting in one connected workspace.", href: "https://touch-in.vercel.app" },
  { name: "Fursa", type: "Opportunity platform", description: "A digital bridge connecting people and businesses to practical opportunities.", href: "https://github.com/devnabibia/Fursa" },
  { name: "Finance Tracker", type: "Personal finance", description: "A clear view of income, spending and financial progress.", href: "https://github.com/devnabibia/finance_tracker" },
];

const principles = [
  ["Understand the problem", "We start with your workflows, users and business goals before choosing a technical solution."],
  ["Build for real use", "We prioritize reliable foundations, clear interfaces, security and maintainable systems."],
  ["Improve continuously", "We test, learn from usage and keep products evolving as your business grows."],
];

export default function App() {
  const [services, setServices] = useState<Service[]>([]);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", service: "web", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    getServices().then((items) => {
      setServices(items);
      if (items.length) setForm((current) => ({ ...current, service: items[0].id }));
    }).catch((error: Error) => setLoadError(error.message));
  }, []);

  const serviceOptions = useMemo(() => services.length ? services : [
    { id: "web", name: "Web applications", summary: "", deliverables: [] },
    { id: "mobile", name: "Mobile applications", summary: "", deliverables: [] },
    { id: "api", name: "APIs and integrations", summary: "", deliverables: [] },
  ], [services]);

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setFeedback("");
    try {
      const result = await sendInquiry(form);
      setFeedback(result.message);
      setStatus("done");
      setForm((current) => ({ ...current, name: "", email: "", message: "" }));
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "We couldn't send your message. Please try again.");
      setStatus("error");
    }
  }

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Nabibia Systems home">
          <span className="brand-mark">N</span>
          <span>NABIBIA <b>SYSTEMS</b></span>
        </a>
        <button className="menu-toggle" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        <nav className={menuOpen ? "navigation open" : "navigation"} aria-label="Main navigation">
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#work" onClick={() => setMenuOpen(false)}>Our work</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a className="nav-cta" href="#contact" onClick={() => setMenuOpen(false)}>Let's talk <span>↗</span></a>
        </nav>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-grid" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
          <div className="hero-content">
            <p className="eyebrow"><span className="eyebrow-dot" /> SOFTWARE ENGINEERING · DIGITAL PRODUCTS · SYSTEMS</p>
            <h1>Engineering<br /><span>what's next.</span></h1>
            <p className="hero-copy">We turn complex business challenges into useful digital products, dependable software and connected systems.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#contact">Start a conversation <span>↗</span></a>
              <a className="text-link" href="#work">Explore our work <span>↓</span></a>
            </div>
          </div>
          <div className="hero-aside"><span className="aside-line" /><p>BUILT WITH PURPOSE.<br />ENGINEERED TO LAST.</p><span className="aside-index">01 — 04</span></div>
          <div className="hero-bottom"><span>INDEPENDENT SOFTWARE COMPANY</span><span>NAIROBI, KENYA · WORKING EVERYWHERE</span></div>
        </section>

        <section className="intro section-wrap">
          <p className="section-kicker">01 / WHAT WE BELIEVE</p>
          <div><h2>Good technology should make work <em>simpler,</em> decisions clearer and businesses stronger.</h2><p className="intro-note">Nabibia Systems is a software engineering company focused on building practical technology for the way people and organizations operate.</p></div>
        </section>

        <section id="services" className="services-section section-wrap">
          <div className="section-heading"><div><p className="section-kicker">02 / CAPABILITIES</p><h2>From first idea<br />to <em>production.</em></h2></div><p>Thoughtful engineering across the full product lifecycle — from architecture and design to launch and ongoing support.</p></div>
          {loadError && <p className="notice error" role="status">Live service details are temporarily unavailable. You can still contact us below.</p>}
          <div className="service-grid">
            {serviceOptions.map((service, index) => (
              <article className="service-card" key={service.id}><span className="card-number">0{index + 1}</span><div className="service-symbol">{["↗", "▦", "⌘", "◈", "↻"][index % 5]}</div><h3>{service.name}</h3><p>{service.summary || "Purpose-built technology shaped around your business needs."}</p><ul>{service.deliverables.map((item) => <li key={item}>{item}</li>)}</ul><a href="#contact" onClick={() => updateField("service", service.id)}>Discuss this service <span>↗</span></a></article>
            ))}
          </div>
        </section>

        <section id="work" className="work-section">
          <div className="section-wrap">
            <div className="section-heading"><div><p className="section-kicker">03 / SELECTED PRODUCTS</p><h2>Ideas made<br /><em>useful.</em></h2></div><p>We build products that solve operational and financial problems — and apply those lessons to every client engagement.</p></div>
            <div className="product-list">
              {products.map((product, index) => <article className="product-row" key={product.name}><span className="product-index">0{index + 1}</span><div className="product-main"><p>{product.type}</p><h3>{product.name}</h3><span>{product.description}</span></div><a href={product.href} target="_blank" rel="noreferrer" aria-label={"Explore " + product.name}>↗</a></article>)}
            </div>
          </div>
        </section>

        <section id="about" className="approach-section section-wrap">
          <div><p className="section-kicker">04 / HOW WE WORK</p><h2>Clarity first.<br /><em>Craft always.</em></h2><p className="approach-copy">We believe the best software comes from understanding the people who use it. Our approach combines careful engineering with a practical view of business outcomes.</p></div>
          <div className="principles">{principles.map(([title, description], index) => <article key={title}><span>0{index + 1}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div>
        </section>

        <section id="contact" className="contact-section">
          <div className="section-wrap contact-layout">
            <div className="contact-copy"><p className="section-kicker">05 / HAVE A PROJECT?</p><h2>Let's build<br /><em>something that matters.</em></h2><p>Tell us what you're working on. Share the challenge, the idea or the system you want to improve. We'll take it from there.</p><a className="contact-email" href="#contact-form">Tell us about your project ↗</a><span className="contact-location">NAIROBI, KENYA · AVAILABLE WORLDWIDE</span></div>
            <form id="contact-form" className="inquiry-form" onSubmit={submit}>
              <label>Your name<input value={form.name} onChange={(e) => updateField("name", e.target.value)} autoComplete="name" placeholder="How should we call you?" required minLength={2} /></label>
              <label>Email address<input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} autoComplete="email" placeholder="you@company.com" required /></label>
              <label>What do you need?<select value={form.service} onChange={(e) => updateField("service", e.target.value)}>{serviceOptions.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</select></label>
              <label>Tell us about your project<textarea rows={5} value={form.message} onChange={(e) => updateField("message", e.target.value)} placeholder="A little about the challenge, goals and timeline..." required minLength={10} /></label>
              <button className="button button-primary submit-button" disabled={status === "sending"}>{status === "sending" ? "Sending message…" : "Send your inquiry"} <span>↗</span></button>
              {status !== "idle" && <p className={"form-feedback " + status} role={status === "error" ? "alert" : "status"}>{feedback}</p>}
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer"><a className="brand footer-brand" href="#home"><span className="brand-mark">N</span><span>NABIBIA <b>SYSTEMS</b></span></a><p>Engineering What's Next.</p><span>© {new Date().getFullYear()} NABIBIA SYSTEMS. ALL RIGHTS RESERVED.</span><a href="#home" className="back-top">BACK TO TOP ↑</a></footer>
    </>
  );
}
