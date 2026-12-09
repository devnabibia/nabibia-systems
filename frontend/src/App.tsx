import { FormEvent, useEffect, useState } from "react";
import { getServices, sendInquiry, Service } from "./api";

export default function App() {
  const [services, setServices] = useState<Service[]>([]);
  const [loadError, setLoadError] = useState("");
  const [active, setActive] = useState(0);

  const [form, setForm] = useState({ name: "", email: "", service: "web", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    getServices().then(setServices).catch((e: Error) => setLoadError(e.message));
  }, []);

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await sendInquiry(form);
      setFeedback(res.message);
      setStatus("done");
      setForm({ name: "", email: "", service: "web", message: "" });
    } catch (err) {
      setFeedback((err as Error).message);
      setStatus("error");
    }
  }

  const current = services[active];

  return (
    <>
      <header className="bar">
        <a className="logo" href="#top">
          <span className="mark" aria-hidden="true" />
          Nabibia Systems
        </a>
        <nav>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <h1>Software built around your business.</h1>
          <p className="lede">
            Nabibia Systems is a software company. We design, build and maintain web and mobile
            products that fit how your business works.
          </p>
          <a className="btn" href="#contact">Start a project</a>
        </section>

        <section id="services" className="section">
          <h2>What we do</h2>
          {loadError && <p className="msg error" role="alert">{loadError}</p>}
          {!loadError && services.length === 0 && <p className="muted">Loading services…</p>}
          {current && (
            <div className="services">
              <div role="tablist" aria-label="Services" className="tabs">
                {services.map((s, i) => (
                  <button
                    key={s.id}
                    role="tab"
                    aria-selected={i === active}
                    className={i === active ? "tab on" : "tab"}
                    onClick={() => setActive(i)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
              <div role="tabpanel" className="panel">
                <p className="panel-sum">{current.summary}</p>
                <ul>
                  {current.deliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>

        <section id="contact" className="section contact">
          <h2>Tell us what you need</h2>
          <form onSubmit={submit} noValidate>
            <label>
              Name
              <input value={form.name} onChange={set("name")} autoComplete="name" required />
            </label>
            <label>
              Email
              <input type="email" value={form.email} onChange={set("email")} autoComplete="email" required />
            </label>
            <label>
              Service
              <select value={form.service} onChange={set("service")}>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </label>
            <label>
              Message
              <textarea rows={5} value={form.message} onChange={set("message")} required />
            </label>
            <button className="btn" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send message"}
            </button>
            {status === "done" && <p className="msg ok" role="status">{feedback}</p>}
            {status === "error" && <p className="msg error" role="alert">{feedback}</p>}
          </form>
        </section>
      </main>

      <footer>© {new Date().getFullYear()} Nabibia Systems</footer>
    </>
  );
}
