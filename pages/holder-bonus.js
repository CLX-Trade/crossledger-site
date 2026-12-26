// CLXT Holder Bonus: summary, registration form and full terms (lib/bonus.js).
// The form posts to the same Formspree form as the home page enquiry form and
// opens and closes by date. Never add a field for a recovery phrase or a key.
import Link from "next/link";
import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Seo from "../components/Seo";
import { trackEvent } from "../lib/analytics";
import { BONUS, TERMS } from "../lib/bonus";
import { CONTRACTS, SITE, shortAddr } from "../lib/site";

const EXCLUDED = /^\s*(china|p\.?r\.?c\.?|korea)\s*$|people.?s republic of china|mainland china|canada|north korea|d\.?p\.?r\.?k|people'?s republic of korea|\biran|\bsyria|\bcuba/i;
const HASHES = /0x[a-fA-F0-9]{64}/g;
const n = (v) => v.toLocaleString("en-US");

export default function HolderBonus() {
  const [phase, setPhase] = useState("open"); // before | open | closed
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);
  const left = BONUS.pool - BONUS.reserved;

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      setPhase(now < Date.parse(BONUS.opens) ? "before" : now < Date.parse(BONUS.registerBy) && left > 0 ? "open" : "closed");
    };
    tick();
    const t = setInterval(tick, 30000);
    return () => clearInterval(t);
  }, [left]);

  async function submit(e) {
    e.preventDefault();
    if (sending || phase !== "open") return;
    const form = e.currentTarget;
    const v = (k) => String(form.elements[k].value).trim();
    const fail = (text) => setStatus({ kind: "error", text });
    if (EXCLUDED.test(v("country"))) return fail("This offer is not open to residents of that country. See clause 4.2 of the terms.");
    if (!/^0x[a-fA-F0-9]{40}$/.test(v("wallet"))) return fail("Please check the wallet address. It starts with 0x and has 42 characters. Never enter a recovery phrase.");
    if (!(v("transactions").match(HASHES) || []).length) return fail("Please add at least one transaction hash or Etherscan link. A hash starts with 0x and has 66 characters.");
    setSending(true); setStatus(null);
    try {
      const res = await fetch(BONUS.form, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("not ok");
      setStatus({ kind: "ok", text: "Thank you. Your registration has been received. We will check it against the Ethereum record and confirm by email how much bonus is reserved for you." });
      trackEvent("holder_bonus_register");
      form.reset();
    } catch {
      fail(`Your registration could not be sent. Please email the same details to ${SITE.email}.`);
    } finally {
      setSending(false);
    }
  }

  return (
    <Layout>
      <Seo
        title="CLXT Holder Bonus | 50% More CLXT for Long-Term Holders"
        description="Open now. Buy at least 1,000 CLXT on MintMe by 10 February 2027, hold it in your own wallet until 11 April 2027 and receive 50% more. Terms and registration."
        path="/holder-bonus"
        image="/clxt-holder-bonus.jpg"
        imageAlt="Hold CLXT, get 50% more: hold 1,000 CLXT, receive a 500 CLXT bonus"
      />
      <section className="hero" style={{ paddingBottom: 32 }}>
        <div className="container" style={{ maxWidth: 900 }}>
          <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">crossledger.trade</Link><span>/</span><span aria-current="page">Holder bonus</span></nav>
          <h1 className="display" style={{ marginTop: 22, fontSize: "clamp(38px,5vw,60px)" }}>Hold CLXT. Receive 50% more.</h1>
          <p className="lede" style={{ marginTop: 20 }}>Open now. Buy at least 1,000 CLXT on MintMe by 10 February 2027, move it to your own wallet, and hold it until 11 April 2027. GDN then sends you 50 CLXT for every 100 you bought and held. There is no draw: everyone who meets the terms is paid, in order of registration, while the pool of 20,000,000 CLXT lasts, up to 50,000 bonus CLXT each.</p>
          <img src="/clxt-holder-bonus.jpg" width="1200" height="630" alt="Hold 1,000 CLXT in your own wallet and receive a 500 CLXT bonus. High risk. GDN is a seller of CLXT. Some countries are excluded. Terms apply." style={{ display: "block", width: "100%", height: "auto", marginTop: 32, borderRadius: 18 }} />
        </div>
      </section>

      <section className="section" style={{ paddingTop: 16 }}>
        <div className="container" style={{ maxWidth: 900 }}>
          <div className="steps" style={{ marginTop: 0 }}>
            <div className="step"><div className="n">01</div><h4>Buy on MintMe</h4><p>Purchases count now: from 8:00 am Tuesday 22 December 2026 to 9:00 am Wednesday 10 February 2027, Brisbane time. Purchases before or after those times do not count.</p></div>
            <div className="step"><div className="n">02</div><h4>Move it to your own wallet</h4><p>CLXT left in a MintMe account does not count. MintMe and the Ethereum network may charge a fee.</p></div>
            <div className="step"><div className="n">03</div><h4>Register here</h4><p>By 9:00 am Wednesday 17 February 2027. The pool is reserved in the order complete registrations arrive.</p></div>
            <div className="step"><div className="n">04</div><h4>Hold until 11 April 2027</h4><p>Your bonus is sent within 14 days after that date. If you sell or move CLXT before then, the bonus is worked out on the lowest balance your registered wallet held.</p></div>
          </div>

          <div className="table-wrap" style={{ marginTop: 32 }}>
            <table className="data">
              <thead><tr><th>You buy and hold</th><th className="num">Bonus</th><th className="num">Total</th></tr></thead>
              <tbody>
                {[1000, 10000, 100000].map((b) => <tr key={b}><td>{n(b)} CLXT</td><td className="num">{n(b / 2)} CLXT</td><td className="num">{n(b * 1.5)} CLXT</td></tr>)}
              </tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>The most one person can receive is 50,000 bonus CLXT.</p>

          <dl className="dl">
            <dt>Left in the pool</dt><dd>{n(left)} of {n(BONUS.pool)} CLXT</dd>
            <dt>Pool wallet</dt><dd>{BONUS.poolWallet ? <a className="mono" href={`https://etherscan.io/token/${CONTRACTS.clxt}?a=${BONUS.poolWallet}`} target="_blank" rel="noopener">{shortAddr(BONUS.poolWallet)}</a> : <>Now in the closed presale contract, <a className="mono" href={`https://etherscan.io/token/${CONTRACTS.clxt}?a=${CONTRACTS.presaleCurrent}`} target="_blank" rel="noopener">{shortAddr(CONTRACTS.presaleCurrent)}</a>. GDN will move it to a separate wallet and publish the address here.</>}</dd>
            <dt>New York times</dt><dd>Buy by 6:00 pm on 9 February 2027, register by 6:00 pm on 16 February and hold until 7:00 pm on 10 April. These are the same moments as the Brisbane times above.</dd>
            <dt>Not open to</dt><dd>Residents of Canada, the People&apos;s Republic of China, North Korea, Iran, Syria and Cuba, or anyone under 18</dd>
          </dl>

          <div className="notice warn" style={{ marginTop: 28 }}>
            <div>
              <p><strong>CLXT is high risk. You could lose all the money you use to buy it.</strong> The market is new and thin, and you may be unable to sell at the price you want, or at all. GDN is a seller of CLXT on MintMe and receives the money from its own sell orders.</p>
              <p>The bonus is a number of tokens, not an amount of money. From 6 April 2027, during the holding period, 350,000,000 CLXT in vesting begins to be released to GDN. Read <Link href="/token#market">where CLXT trades</Link> before you buy.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="register" className="section section-soft">
        <div className="container" style={{ maxWidth: 900 }}>
          <div className="section-head"><span className="eyebrow">Register</span><h2 className="h-section">{phase === "open" ? "Register your purchase." : phase === "closed" ? "Registration is closed." : "Registration is not open yet."}</h2>
            <p className="lede">{phase === "open" ? "Complete this after your CLXT has arrived in your own wallet." : phase === "closed" ? `Questions about a registration go to ${SITE.email}.` : "The form opens here at 9:00 am Brisbane time, with the purchase period."}</p></div>
          {phase === "before" && <div className="hero-actions"><a className="btn btn-primary" href={SITE.telegramChannel} target="_blank" rel="noopener">Get the opening notice on Telegram ↗</a><Link className="btn btn-outline" href="/token#buy">How to buy CLXT</Link></div>}
          {phase === "open" && (
            <form onSubmit={submit} className="form card">
              <input type="hidden" name="_subject" value={`CLXT Holder Bonus registration ${BONUS.ref}`} />
              <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
              <div className="form-row">
                <label>Full name<input type="text" name="fullName" autoComplete="name" required /></label>
                <label>Country of residence<input type="text" name="country" autoComplete="country-name" required /></label>
              </div>
              <div className="form-row">
                <label>Email<input type="email" name="email" autoComplete="email" required /></label>
                <label>CLXT bought<input type="number" name="clxtBought" min="1000" step="any" inputMode="decimal" required /></label>
              </div>
              <label>Your Ethereum wallet address<input type="text" name="wallet" placeholder="0x…" autoComplete="off" spellCheck={false} required /></label>
              <label>Transaction hash or Etherscan link<textarea name="transactions" rows={3} placeholder="The transfer that brought your CLXT to this wallet. One per line if there are several." spellCheck={false} required /></label>
              <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontWeight: 500 }}><input type="checkbox" name="acceptedTerms" value="yes" required style={{ width: 18, height: 18, marginTop: 2, flexShrink: 0 }} /><span>I am at least 18, I do not live in a country where this offer is not open, this is my only registration, and I accept the terms below.</span></label>
              {status && <p className={`form-status${status.kind === "error" ? " error" : ""}`} role="status">{status.text}</p>}
              <button type="submit" className="btn btn-primary btn-lg" disabled={sending}>{sending ? "Sending…" : "Register"}</button>
              <p className="small muted">We will never ask for your recovery phrase, your private key or a payment. The form is delivered by our form provider, Formspree. See our <Link href="/privacy">privacy notice</Link>.</p>
            </form>
          )}
        </div>
      </section>

      <section id="terms" className="section">
        <div className="container" style={{ maxWidth: 900 }}>
          <div className="section-head"><span className="eyebrow">Terms</span><h2 className="h-section">Terms and conditions.</h2>
            <p className="lede">Reference {BONUS.ref}, published 26 December 2026, replacing Rev 1 of 22 December 2026. The only change is that residents of the United States can now take part. The promoter is {SITE.entity} (ACN {SITE.acn}), called GDN below. The purchase period runs from 8:00 am Tuesday 22 December 2026 to 9:00 am Wednesday 10 February 2027, and the holding date is 9:00 am Sunday 11 April 2027, all Brisbane time.</p></div>
          <p><a className="btn btn-outline" href={BONUS.pdf} target="_blank" rel="noopener">Download the terms (PDF)</a></p>
          {TERMS.map((s, i) => (
            <div key={s.h} style={{ marginTop: 32 }}>
              <h3>{i + 1}. {s.h}</h3>
              {s.p && <p style={{ marginTop: 10 }}>{s.p}</p>}
              {s.c && s.c.map(([b, t], j) => <p key={j} style={{ marginTop: 10 }}><span className="muted">{i + 1}.{j + 1}</span> {b && <strong>{b} </strong>}{t}</p>)}
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
