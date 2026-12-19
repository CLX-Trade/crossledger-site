import Link from "next/link";
import { useState } from "react";
import Layout from "../components/Layout";
import Seo from "../components/Seo";
import HeroArt from "../components/HeroArt";
import AddTokenButton from "../components/AddTokenButton";
import { CONTRACTS, SITE, shortAddr } from "../lib/site";
import { trackEvent } from "../lib/analytics";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/mlgpnvbk";

const ALLOCATION = [
  { title: "Ecosystem and trade incentives", pct: 35, color: "#3355ff", desc: "Rebates for early trades, corridor onboarding and verifier incentives. Locked until April 2027, then vests to October 2029." },
  { title: "Treasury and compliance", pct: 20, color: "#7b5cff", desc: "Licensing, audits, legal work and operating reserve." },
  { title: "Founders and team", pct: 15, color: "#14b8a6", desc: "Locked until October 2027, then vests to October 2029." },
  { title: "Strategic investors", pct: 15, color: "#f59e0b", desc: "Seed partners and the public presale, which closed on 13 December 2026." },
  { title: "Exchange and liquidity", pct: 10, color: "#ec4899", desc: "Liquidity at listing. Timelocked until October 2027." },
  { title: "Operations and partnerships", pct: 5, color: "#64748b", desc: "Integrations and commercial partnerships." },
];

const Icon = {
  doc: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></svg>,
  lock: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></svg>,
  check: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" /><path d="M9 12l2 2 4-4" /></svg>,
  layers: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 2 8l10 5 10-5z" /><path d="M2 13l10 5 10-5" /></svg>,
  globe: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>,
  one: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h4l3-8 4 16 3-8h2" /></svg>,
  desk: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 18h18M5 18V9l7-5 7 5v9M9 18v-5h6v5" /></svg>,
  warn: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17h.01" /></svg>,
};

export default function HomePage() {
  const [contactStatus, setContactStatus] = useState(null);
  const [contactSending, setContactSending] = useState(false);

  async function handleContactSubmit(e) {
    e.preventDefault();
    if (contactSending) return;
    setContactSending(true); setContactStatus(null);
    const form = e.currentTarget;
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (res.ok) {
        setContactStatus({ kind: "ok", text: "Thanks. Your message has been sent and we will reply within two business days." });
        // Counted in GA4 as a lead, with the enquiry type only: never the
        // name, email address or message. Read before reset() clears it.
        trackEvent("generate_lead", { enquiry_type: form.elements.enquiryType?.value || "unspecified" });
        form.reset();
      } else {
        setContactStatus({ kind: "error", text: `Your message could not be sent. Please email ${SITE.email}.` });
      }
    } catch {
      setContactStatus({ kind: "error", text: `Your message could not be sent. Please email ${SITE.email}.` });
    } finally {
      setContactSending(false);
    }
  }

  return (
    <Layout>
      <Seo
        title="CrossLedger (CLXT) | Settlement Software for Commodity Trade"
        description="CrossLedger is settlement software for physical commodity trade: a smart contract holds the buyer's stablecoins and pays the seller once the documents comply."
        path="/"
        jsonLd={{ "@context": "https://schema.org", "@type": "WebSite", name: "CrossLedger", url: SITE.url }}
      />

      {/* ── Hero ── */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <a href={SITE.portal} className="pill" style={{ textDecoration: "none" }}><span className="dot" style={{ background: "var(--primary)" }} />Client portal live · CLXT token audit completed</a>
            <h1 className="display">Commodity trade, settled on proof.</h1>
            <p className="lede">CrossLedger is settlement software for physical commodity trade. A smart contract created for each trade holds the buyer&apos;s stablecoins, the documents and inspection are examined on the platform, and the seller is paid only once they comply. Built by GDN Group, a commodity trading house, for the trades it does every day, and now onboarding the companies that will use it.</p>
            <div className="hero-actions">
              <a href={SITE.portal} className="btn btn-primary btn-lg">Open the client portal</a>
              <Link href="/contact" className="btn btn-outline btn-lg">Discuss a pilot trade</Link>
              <Link href="/how-it-works" className="btn btn-ghost btn-lg">How it works →</Link>
            </div>
            <p className="small muted" style={{ marginTop: 20 }}>
              CLXT trades on MintMe. <a href="#buy"><strong>How to buy CLXT →</strong></a> · <a href="#security">Security status</a>
            </p>
          </div>
          <div className="hero-art"><HeroArt /></div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section style={{ padding: "0 0 24px" }}>
        <div className="container">
          <div className="stats">
            <div className="stat"><div className="v">US$2.5T</div><div className="l">Global trade finance gap</div><div className="s">Asian Development Bank, 2023</div></div>
            <div className="stat"><div className="v">5–14 days</div><div className="l">Typical letter of credit settlement</div><div className="s">After document presentation</div></div>
            <div className="stat"><div className="v">Up to 36</div><div className="l">Original documents per shipment</div><div className="s">ICC Digital Standards Initiative</div></div>
            <div className="stat"><div className="v">0.25%</div><div className="l">CrossLedger Credit fee</div><div className="s"><a href={`${SITE.portal}/fees`}>Published fee schedule</a></div></div>
          </div>
        </div>
      </section>

      {/* ── Two paths ── */}
      <section style={{ padding: "48px 0 0" }}>
        <div className="container grid grid-2">
          <div className="card">
            <span className="tag">Traders, inspectors, financiers</span>
            <h2 className="h-card">Settle a trade on proof</h2>
            <p>We are inviting pilot partners on the corridors GDN already trades. See how a trade settles, then tell us your commodity, parcel size and route.</p>
            <div className="hero-actions" style={{ marginTop: 18 }}>
              <Link href="/contact" className="btn btn-primary">Discuss a pilot trade</Link>
              <Link href="/how-it-works" className="btn btn-outline">How it works</Link>
            </div>
          </div>
          <div className="card">
            <span className="tag">CLXT holders and followers</span>
            <h2 className="h-card">Token, market and security status</h2>
            <p>On-chain facts, the planned allocation, the vesting locks and where CLXT trades, each linked to its source so you can check it yourself.</p>
            <div className="hero-actions" style={{ marginTop: 18 }}>
              <a href="#token" className="btn btn-outline">CLXT token</a>
              <a href="#buy" className="btn btn-outline">Where to buy</a>
              <a href="#security" className="btn btn-ghost">Security →</a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Client portal ── */}
      <section id="portal" className="portal-band">
        <div className="container portal-grid">
          <div className="portal-copy">
            <span className="portal-eyebrow">CrossLedger client portal · live</span>
            <h2 className="portal-title">Ready to begin?</h2>
            <p className="portal-lede">Buyers, sellers, brokers, financiers, inspectors and arbitrators can now apply for a CrossLedger account. Apply once, with your company documents, owners and trade profile, and we review it before your first trade.</p>
            <ul className="portal-points">
              <li>KYC and due diligence for every role</li>
              <li>Every applicant screened against the OFAC and UN sanctions lists</li>
              <li>A deal room for offers, documents, inspection, examination and disputes</li>
              <li>Its own secure site, separate from this one: app.crossledger.trade</li>
            </ul>
            <div className="hero-actions">
              <a href={SITE.portal} className="btn btn-lg portal-btn">Open the client portal →</a>
            </div>
            <p className="portal-note">Onboarding is open now. Comfort letters and trade instruments open once the independent audit of the platform contracts is complete.</p>
          </div>
          <a href={SITE.portal} className="portal-shot" aria-label="Open the CrossLedger client portal">
            <span className="portal-bar" aria-hidden="true"><i /><i /><i /><em>app.crossledger.trade</em></span>
            <img src="/portal-preview.jpg" width="1600" height="1000" loading="lazy" alt="The CrossLedger client portal: the CrossLedger seal and the question “Are you ready for the future?” above an Enter button." />
          </a>
        </div>
      </section>

      {/* ── What it does ── */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">What CrossLedger does</span>
            <h2 className="h-section">Four building blocks for settling physical trade.</h2>
            <p className="lede">No new money for settlement, and no consortium to join. Trades settle in dollar stablecoins between the two parties. The money and its movements can be checked on Ethereum, and the deal itself stays private on the platform.</p>
          </div>
          <div className="grid grid-4">
            <Link href="/whitepaper#registry" className="card card-link"><div className="card-icon">{Icon.doc}</div><h3 className="h-card">Trade documents</h3><p>Each bill of lading, invoice and certificate is filed on the platform, encrypted and fingerprinted, and a second filing of the same file is flagged.</p><span className="more">Read more →</span></Link>
            <Link href="/whitepaper#escrow" className="card card-link"><div className="card-icon">{Icon.lock}</div><h3 className="h-card">Trade instruments</h3><p>The buyer funds a contract for that one trade, as a CrossLedger Credit, Standby or Escrow. Neither side can take the money alone, and it can only go to the seller or back to the buyer.</p><span className="more">Read more →</span></Link>
            <Link href="/whitepaper#attestations" className="card card-link"><div className="card-icon">{Icon.check}</div><h3 className="h-card">Inspection attestations</h3><p>The inspector named on the deal signs the quantity and quality result with its registered wallet. CrossLedger&apos;s examiner weighs it with the other documents before payment is instructed.</p><span className="more">Read more →</span></Link>
            <Link href="/whitepaper#disputes" className="card card-link"><div className="card-icon">{Icon.layers}</div><h3 className="h-card">Disputes with an exit</h3><p>On a deal that names an arbitrator, a dispute freezes the funds until the arbitrator rules, the parties settle or 90 days pass. Every offer names its governing law.</p><span className="more">Read more →</span></Link>
          </div>
        </div>
      </section>

      {/* ── Flow ── */}
      <section className="section section-soft">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">A trade, end to end</span>
            <h2 className="h-section">30,000 tonnes of diesel, paid after the dip test.</h2>
            <p className="lede">How an in-tank EN590 sale at a storage terminal runs on CrossLedger, the kind of trade GDN&apos;s desk handles. Five steps on one platform.</p>
          </div>
          <div className="flow">
            <div className="flow-step"><h4>Terms fixed</h4><p>Buyer and seller agree quantity, price, documents, tolerance, expiry, governing law, inspector and arbitrator.</p></div>
            <div className="flow-step"><h4>Instrument issued</h4><p>The buyer issues a CrossLedger Credit in USDT from its own wallet. The seller can check the contract&apos;s balance on Ethereum.</p></div>
            <div className="flow-step"><h4>Documents filed</h4><p>Tank receipt and invoice are filed and fingerprinted. A file already on the platform is flagged.</p></div>
            <div className="flow-step"><h4>Inspection signed</h4><p>The inspector dips and tests the tank and signs volume and quality with its registered wallet.</p></div>
            <div className="flow-step"><h4>Seller paid</h4><p>Once CrossLedger&apos;s examiner finds the documents compliant, its settlement agent instructs the contract, which pays the seller in that same transaction.</p></div>
          </div>
          <p style={{ marginTop: 28 }}><Link href="/how-it-works" className="btn btn-ghost">See how it works in detail →</Link></p>
        </div>
      </section>

      {/* ── Why this works now ── */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Why this time is different</span>
            <h2 className="h-section">The consortium era ended. The problem did not.</h2>
            <p className="lede">we.trade, Marco Polo, Contour and TradeLens all built trade networks on private blockchains, and all four have closed. The technology worked; asking every bank and carrier to join one private network first did not.</p>
          </div>
          <div className="grid grid-3">
            <div className="card"><div className="card-icon">{Icon.globe}</div><h3 className="h-card">Public and checkable</h3><p>Built on Ethereum. Anyone can check a contract and the money in it without joining a private network. Companies apply to become verified members before they trade.</p></div>
            <div className="card"><div className="card-icon">{Icon.one}</div><h3 className="h-card">Useful from trade one</h3><p>Two parties and an inspector get value from a single trade. No network effect needed to start.</p></div>
            <div className="card"><div className="card-icon">{Icon.desk}</div><h3 className="h-card">Built on a trading desk</h3><p>GDN trades refined products, sugar and agricultural commodities. The platform must work there first.</p></div>
          </div>
        </div>
      </section>

      {/* ── Corridors ── */}
      <section id="corridors" className="section section-soft">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Target corridors</span>
            <h2 className="h-section">Starting where GDN already trades.</h2>
          </div>
          <div className="grid grid-3">
            <div className="card"><span className="tag">Australia → Asia</span><h3 className="h-card">Energy and bulk</h3><p>EN590 diesel, sugar and bulk commodities between Australian and Asian ports, where letter of credit costs weigh hardest on mid-tier exporters.</p></div>
            <div className="card"><span className="tag">East Africa → Europe</span><h3 className="h-card">Specialty agriculture</h3><p>Coffee, tea and cashews from producer cooperatives that often wait weeks after delivery to be paid.</p></div>
            <div className="card"><span className="tag">South America → Asia</span><h3 className="h-card">Metals and biofuels</h3><p>Copper, lithium concentrate, bioethanol and sugar, where volatile prices make milestone-based release valuable.</p></div>
          </div>
        </div>
      </section>

      {/* ── Token ── */}
      <section id="token" className="section">
        <div className="container">
          <div className="section-head">
            <img className="coin" src="/clxt-logo-cmc.png" width="96" height="96" alt="CLXT token logo" style={{ marginBottom: 18 }} />
            <span className="eyebrow">The CLXT token</span>
            <h2 className="h-section">A utility token with a narrow job.</h2>
            <p className="lede">Trades settle in stablecoins. CLXT is designed to pay platform fees at a discount and, later, to bond the inspectors and arbitrators named on deals. It is not a share, and pays no dividend or interest.</p>
            <AddTokenButton />
          </div>
          <div className="grid grid-4" style={{ marginBottom: 40 }}>
            <div className="card"><div className="muted small">Standard</div><h3 className="h-card" style={{ marginTop: 6 }}>ERC-20 · Ethereum</h3></div>
            <div className="card"><div className="muted small">Initial supply</div><h3 className="h-card" style={{ marginTop: 6 }}>1,000,000,000</h3></div>
            <div className="card"><div className="muted small">Token contract</div><h3 className="h-card" style={{ marginTop: 6 }}><a href={`https://etherscan.io/token/${CONTRACTS.clxt}`} target="_blank" rel="noopener" className="mono">{shortAddr(CONTRACTS.clxt)} ↗</a></h3></div>
            <div className="card"><div className="muted small">Platform utility</div><h3 className="h-card" style={{ marginTop: 6 }}>Fees · verifier bonds</h3></div>
          </div>
          <h3 className="h-card">Planned allocation</h3>
          <div className="alloc-bar" role="img" aria-label="Allocation: 35% ecosystem, 20% treasury, 15% team, 15% investors, 10% liquidity, 5% operations">
            {ALLOCATION.map((a) => <span key={a.title} style={{ width: `${a.pct}%`, background: a.color }} />)}
          </div>
          <div className="alloc-legend">
            {ALLOCATION.map((a) => (
              <div className="alloc-item" key={a.title}>
                <span className="sw" style={{ background: a.color }} />
                <b><span className="pct">{a.pct}%</span> {a.title}</b>
                <p>{a.desc}</p>
              </div>
            ))}
          </div>
          <div className="notice" style={{ marginTop: 32 }}>
            {Icon.lock}
            <div>
              <p><strong>60% of supply is locked on-chain.</strong> The ecosystem, team and liquidity allocations sit in non-cancelable Sablier vesting streams, and the token contract has no owner. <Link href="/token">See every holder and lock →</Link></p>
              <p>CLXT is the standard OpenZeppelin ERC-20 at <a href={`https://etherscan.io/token/${CONTRACTS.clxt}`} target="_blank" rel="noopener" className="mono">{shortAddr(CONTRACTS.clxt)}</a>, with a fixed supply and verified source. Always check this address before you add or buy CLXT.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Buy CLXT ──
          The presale closed on 13 December 2026 and its checkout was removed from
          this page on 20 December 2026. The "presale" anchor stays, because older
          posts and the whitepaper link to it. */}
      <section id="buy" className="section section-soft">
        <div className="container" id="presale">
          <div className="section-head">
            <span className="eyebrow">Buy CLXT</span>
            <h2 className="h-section">Buy CLXT on MintMe.</h2>
            <p className="lede">CLXT trades on MintMe, an independent exchange, against USDT, ETH and MINTME. GDN&apos;s own sell orders are on the CLXT/USDT and CLXT/ETH markets. The presale closed on 13 December 2026, so CLXT is no longer sold on this site.</p>
          </div>
          <div className="grid grid-2">
            <div className="card">
              <span className="tag">With a MintMe account</span>
              <h3 className="h-card">Buy with USDT or ETH</h3>
              <p>Open an account at MintMe, deposit USDT or ETH, then place a buy order on the CLXT market. MintMe does not allow people in the United States to hold or trade in its accounts. If that is you, use your own wallet through MintMe&apos;s DEX tab instead.</p>
              <div className="hero-actions" style={{ marginTop: 18 }}>
                <a className="btn btn-primary" href={SITE.mintmeUsdt} target="_blank" rel="noopener" onClick={() => trackEvent("mintme_click", { market: "CLXT_USDT", place: "home" })}>CLXT/USDT on MintMe ↗</a>
                <a className="btn btn-outline" href={SITE.mintmeEth} target="_blank" rel="noopener" onClick={() => trackEvent("mintme_click", { market: "CLXT_ETH", place: "home" })}>CLXT/ETH on MintMe ↗</a>
              </div>
              <div className="card-meta"><Link href="/token#buy">Step by step guide →</Link></div>
            </div>
            <div className="card">
              <span className="tag">From your own wallet</span>
              <h3 className="h-card">Buy with ETH, no account</h3>
              <p>Pay with ETH straight from a wallet such as MetaMask, using the DEX tab on MintMe&apos;s CLXT page. This is the route for buyers in the United States.</p>
              <div className="hero-actions" style={{ marginTop: 18 }}>
                <Link className="btn btn-primary" href="/token#buy-wallet">See the wallet steps →</Link>
              </div>
              <div className="card-meta">Never type your recovery phrase into any website</div>
            </div>
          </div>
          <div className="card" style={{ marginTop: 20 }}>
            <span className="tag">Coming soon</span>
            <h3 className="h-card">CLXT on CoinGabbar</h3>
            <p>CoinGabbar, a crypto news and listings site, has CLXT&apos;s details for a listing. We will add the link here once the page is live. CoinGabbar is an information site: CLXT itself is bought on MintMe.</p>
            <div className="card-meta"><a href={SITE.coingabbar} target="_blank" rel="noopener">Visit CoinGabbar ↗</a></div>
          </div>
          <div className="card" style={{ marginTop: 20 }}>
            <span className="tag">From 11 January 2027</span>
            <h3 className="h-card">CLXT Holder Bonus: hold, and receive 50% more</h3>
            <p>Buy at least 1,000 CLXT on MintMe between 11 January and 10 February 2027, hold it in your own wallet until 11 May 2027, and GDN sends you 50% more, from a pool of 2,000,000 CLXT. Purchases before 11 January do not count. Not open to residents of the United States and some other countries.</p>
            <div className="hero-actions" style={{ marginTop: 18 }}><Link className="btn btn-primary" href="/holder-bonus">See the terms →</Link></div>
          </div>
          <div className="notice warn" style={{ marginTop: 20 }}>
            {Icon.warn}
            <div>
              <p><strong>CLXT is high risk, including total loss of the amount paid.</strong> This is a new, thin market and GDN is a seller in it. You may be unable to sell at the price you want, or at all. Read <Link href="/token#market">where CLXT trades</Link> and the <a href="#risk">risk disclosure</a> before you buy.</p>
              <p>Check that the page shows the CLXT contract <a href={`https://etherscan.io/token/${CONTRACTS.clxt}`} target="_blank" rel="noopener" className="mono">{shortAddr(CONTRACTS.clxt)}</a>. GDN will never ask you to send funds to a person or a private wallet to buy CLXT.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Security & compliance ── */}
      <section id="security" className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Security and compliance</span>
            <h2 className="h-section">Where the contracts and the company stand.</h2>
            <p className="lede">A plain statement of the contracts, the audit and the company, updated when anything changes.</p>
          </div>
          <div className="grid grid-3">
            <div className="card"><span className="tag ok">Completed</span><h3 className="h-card">Token and presale audit</h3><p>Hashlock, an Australian smart-contract security firm, has completed its audit of the CLXT token and presale contracts. It has confirmed to GDN that it found no issues and that no further work is needed. The platform&apos;s trade contracts are separate, and are audited before they hold any third-party funds.</p><div className="card-meta">Report link and Etherscan audit marking to follow</div></div>
            <div className="card"><span className="tag ok">Verified source</span><h3 className="h-card">Standard token contract</h3><p>CLXT is the unmodified OpenZeppelin ERC-20: a fixed supply of 1,000,000,000, no owner, no mint, no pause and no transfer fees. Its source is verified on Etherscan as an exact match.</p><div className="card-meta"><Link href="/token">Token facts →</Link> · <a href={`https://etherscan.io/token/${CONTRACTS.clxt}#code`} target="_blank" rel="noopener">Source ↗</a></div></div>
            <div className="card"><span className="tag ok">Verified source</span><h3 className="h-card">Presale contract</h3><p>The presale closed on 13 December 2026 and the contract no longer sells CLXT. Its owner can withdraw the unsold tokens, change the sale settings and reopen the sale.</p><div className="card-meta"><a href={`https://etherscan.io/address/${CONTRACTS.presale}#code`} target="_blank" rel="noopener">Presale source ↗</a></div></div>
            <div className="card"><span className="tag ok">Locked on-chain</span><h3 className="h-card">Vesting locks</h3><p>60% of supply sits in three non-cancelable Sablier vesting streams: ecosystem incentives, founders and team, and exchange liquidity. Nobody, including GDN, can release them early.</p><div className="card-meta"><Link href="/token">Every holder and lock →</Link></div></div>
            <div className="card"><span className="tag ok">Advice received</span><h3 className="h-card">Australian regulatory position</h3><p>GDN Enterprise Pty Ltd is ASIC-registered and does not hold an Australian Financial Services Licence. GDN received Australian legal advice on CLXT and the presale and, on that advice, opened the presale to Australian residents.</p><div className="card-meta">ACN {SITE.acn}</div></div>
            <div className="card"><span className="tag ok">Open</span><h3 className="h-card">Vulnerability disclosure</h3><p>Report vulnerabilities in the deployed contracts through the contact form. Reproducible findings are eligible for CLXT bounty rewards graded by severity.</p><div className="card-meta"><Link href="/contact">Report an issue →</Link></div></div>
          </div>
          <div className="card" style={{ marginTop: 20 }}>
            <h3 className="h-card" style={{ marginTop: 0 }}>Jurisdictional restrictions</h3>
            <p>CLXT is <strong>not offered</strong> to residents of Canada, the People&apos;s Republic of China, North Korea, Iran, Syria, Cuba, or any jurisdiction subject to comprehensive sanctions or where the offer would require a licence or registration GDN does not hold. CLXT is bought on MintMe, which applies its own terms and restrictions as well. Each participant is responsible for confirming eligibility under their own law.</p>
          </div>
        </div>
      </section>

      {/* ── Roadmap ── */}
      <section className="section section-soft">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Roadmap</span>
            <h2 className="h-section">Sequenced by readiness, not by date.</h2>
            <p className="lede">Each phase starts when the previous one&apos;s deliverables exist and can be checked.</p>
          </div>
          <div className="roadmap">
            <div className="road"><div className="phase">PHASE 1 · DONE</div><h4>Foundation</h4><ul><li>✓ Token and presale contracts verified on Etherscan</li><li>✓ 60% of supply locked in vesting</li><li>✓ Australian legal advice received</li><li>✓ Client portal live: onboarding, KYC and sanctions screening</li><li>✓ Deal workflow built: offers, documents, inspection, examination and disputes</li><li>✓ Token and presale audit completed by Hashlock</li><li>✓ CLXT trading on MintMe</li></ul></div>
            <div className="road active"><div className="phase">PHASE 2 · NOW</div><h4>First trades</h4><ul><li>Platform contract audit, then deployment on Ethereum</li><li>Comfort letters and trade instruments open</li><li>Pilot trades on GDN&apos;s desk</li></ul></div>
            <div className="road"><div className="phase">PHASE 3</div><h4>Open corridors</h4><ul><li>Third-party trades</li><li>Verifier bonding in CLXT</li></ul></div>
            <div className="road"><div className="phase">PHASE 4</div><h4>Network</h4><ul><li>Bonded arbitration panel</li><li>Enterprise integrations</li><li>Fee governance</li><li>More corridors</li></ul></div>
          </div>
        </div>
      </section>

      {/* ── Team ── */}
      <section id="team" className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Team</span>
            <h2 className="h-section">Built around trade, not crypto cycles.</h2>
            <p className="lede">CrossLedger is built by GDN Group ({SITE.entity}, ACN {SITE.acn}). Team biographies are published on the <a href="https://www.gdngroup.com.au/#about" target="_blank" rel="noopener">GDN Group website</a>.</p>
          </div>
          <div className="grid grid-3">
            <div className="card person"><div className="avatar">GD</div><div className="role">Founder &amp; CEO · Brisbane</div><h4>Guilherme Di Nardo</h4><p>Leads GDN Group&apos;s trading and advisory work across petroleum products, agricultural commodities and sovereign advisory engagements.</p><a className="person-link" href="https://www.gdngroup.com.au/#about" target="_blank" rel="noopener">Profile at GDN Group ↗</a></div>
            <div className="card person"><div className="avatar">TY</div><div className="role">CTO</div><h4>Tom Young</h4><p>Leads smart-contract development and platform engineering across the token, presale and verification layers.</p><a className="person-link" href="https://www.gdngroup.com.au/#about" target="_blank" rel="noopener">Profile at GDN Group ↗</a></div>
            <div className="card person"><div className="avatar">FN</div><div className="role">United States · Orlando</div><h4>Fernando Nicola</h4><p>Commodity trading background with international energy trading houses, focused on North and Latin American markets.</p><a className="person-link" href="https://www.gdngroup.com.au/#about" target="_blank" rel="noopener">Profile at GDN Group ↗</a></div>
            <div className="card person"><div className="avatar">MD</div><div className="role">UAE &amp; Gulf · Dubai</div><h4>Mathew Dunn</h4><p>Leads Gulf relationships and blockchain integration for CrossLedger.</p><a className="person-link" href="https://www.gdngroup.com.au/#about" target="_blank" rel="noopener">Profile at GDN Group ↗</a></div>
            <div className="card person"><div className="avatar">MV</div><div className="role">Brazil &amp; South America · São Paulo</div><h4>Marcos &quot;Kito&quot; Vianna</h4><p>Over twenty years in trading, freight forwarding and port logistics across South America.</p><a className="person-link" href="https://www.gdngroup.com.au/#about" target="_blank" rel="noopener">Profile at GDN Group ↗</a></div>
            <Link href="/contact" className="card card-link"><div className="card-icon">{Icon.globe}</div><h3 className="h-card">Work with us</h3><p>Traders, inspectors, terminals and financiers interested in pilot trades: get in touch.</p><span className="more">Contact the team →</span></Link>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="section section-soft">
        <div className="container" style={{ maxWidth: 900 }}>
          <div className="section-head">
            <span className="eyebrow">FAQ</span>
            <h2 className="h-section">Straight answers.</h2>
          </div>
          <details className="faq" open><summary>What is CrossLedger?</summary><div className="answer"><p>Settlement software for cross-border commodity trade. A smart contract holds the buyer&apos;s stablecoins for each trade, documents are filed and examined privately on the platform, the platform&apos;s settlement agent instructs payment, and a named arbitrator can rule on disputes. It is built by GDN Group, an Australian trade and advisory group.</p></div></details>
          <details className="faq"><summary>Is the platform live?</summary><div className="answer"><p>Yes. The client portal at <a href={SITE.portal}>app.crossledger.trade</a> is live: companies apply, pass KYC, due diligence and sanctions screening, and are reviewed before their first trade. Comfort letters and trade instruments open once the independent audit of the platform contracts is complete.</p></div></details>
          <details className="faq"><summary>Can I buy CLXT right now?</summary><div className="answer"><p>Yes, on MintMe, an independent exchange, where CLXT trades against USDT, ETH and MINTME. The presale has closed, so CLXT is no longer sold on this site. MintMe is a new, thin market for CLXT, and GDN is a seller there. <Link href="/token#buy">How to buy CLXT →</Link></p></div></details>
          <details className="faq"><summary>When did the presale close?</summary><div className="answer"><p>Sunday 13 December 2026 at 12:00 UTC (10pm AEST). The close was first extended from 15 to 22 November, and then to 13 December, as announced on <a href="https://x.com/CrossLedgerCLX" target="_blank" rel="noopener">@CrossLedgerCLX</a>.</p></div></details>
          <details className="faq"><summary>Which contract is CLXT?</summary><div className="answer"><p>CLXT is <a href={`https://etherscan.io/token/${CONTRACTS.clxt}`} target="_blank" rel="noopener" className="mono">{CONTRACTS.clxt}</a> on Ethereum, the standard OpenZeppelin ERC-20 with a fixed supply and no owner. Add it to your wallet from this page, and check that the address matches before you buy on MintMe. An earlier CLXT contract, {shortAddr(CONTRACTS.clxtRetired)}, is retired: do not buy it or accept it as CLXT. <Link href="/token#migration">Token facts →</Link></p></div></details>
          <details className="faq"><summary>What do I need to buy CLXT?</summary><div className="answer"><p>With a MintMe account, USDT or ETH deposited to the address MintMe shows you, on the network it names. From your own wallet, ETH on Ethereum, which also pays the network fee. <Link href="/token#buy">Step by step guide →</Link></p></div></details>
          <details className="faq"><summary>Where else will CLXT be listed?</summary><div className="answer"><p>CoinGabbar, a crypto news and listings site, has CLXT&apos;s details for a listing, and we will link to the page once it is live. It is an information site, not an exchange. CLXT trades only on MintMe today.</p></div></details>
          <details className="faq"><summary>What were the presale prices?</summary><div className="answer"><p>The presale ran at US$0.10 and closed on 13 December 2026. Stages 2, 3 and 4 of the published plan were not held. These are sale prices, not valuations, and CrossLedger publishes no target price.</p></div></details>
          <details className="faq"><summary>What is the minimum purchase?</summary><div className="answer"><p>MintMe sets its own minimums and shows them before you confirm. On 16 December 2026 the minimum from your own wallet was about 0.001 ETH.</p></div></details>
          <details className="faq"><summary>Is the code audited?</summary><div className="answer"><p>Yes, for the CLXT token and presale contracts. Hashlock, an Australian smart-contract security firm, has completed its audit of the CLXT token and presale contracts. It has confirmed to GDN that it found no issues and that no further work is needed. The written report will be linked on this site once it is available, and Etherscan has not marked the audit yet. The platform&apos;s trade contracts are not covered by it: they will be audited before they hold any third-party funds. An audit lowers smart-contract risk but does not remove it.</p></div></details>
          <details className="faq"><summary>Which wallets can hold CLXT?</summary><div className="answer"><p>Any Ethereum wallet, including MetaMask, Coinbase Wallet, Trust Wallet, Rainbow and Ledger. To show CLXT in yours, use the add to wallet button in the <a href="#token">token section</a>. On mobile, open this site in your wallet&apos;s browser or scan the WalletConnect QR code.</p></div></details>
          <details className="faq"><summary>How is GDN regulated in Australia?</summary><div className="answer"><p>GDN Enterprise Pty Ltd is an Australian proprietary company registered with ASIC. It does not hold an Australian Financial Services Licence. GDN received Australian legal advice on CLXT and the presale and, on that advice, opened the presale to Australian residents. Digital asset regulation in Australia is being reformed and the position may change.</p></div></details>
          <details className="faq"><summary>Who can take part?</summary><div className="answer"><p>CLXT is not offered to residents of Canada, China, North Korea, Iran, Syria, Cuba or other comprehensively sanctioned jurisdictions. MintMe applies its own terms as well. Confirming eligibility under your own law is your responsibility.</p></div></details>
          <details className="faq"><summary>What are the main risks?</summary><div className="answer"><p>Total loss, development risk, smart-contract risk (an audit lowers it but does not remove it), concentration of supply (60% is locked, but about 36% sits unlocked in the owner address), regulatory change, and a thin market: CLXT trades on a single exchange, since 14 December 2026, and you may be unable to sell at the price you want, or at all. Read the <Link href="/whitepaper#risks">full risk factors</Link>.</p></div></details>
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contact" className="section">
        <div className="container contact-grid">
          <div>
            <span className="eyebrow">Get in touch</span>
            <h2 className="h-section">Let&apos;s talk trade.</h2>
            <p className="lede" style={{ marginTop: 16 }}>Traders, inspectors, terminals, financiers and press: tell us what you need.</p>
            <dl className="dl">
              <dt>Email</dt><dd><a href={`mailto:${SITE.email}?subject=CrossLedger%20enquiry`}>{SITE.email}</a></dd>
              <dt>Office</dt><dd>{SITE.address}</dd>
              <dt>Hours</dt><dd>Monday to Friday, 9am to 5pm AEST</dd>
            </dl>
          </div>
          <form onSubmit={handleContactSubmit} className="form card">
            <div className="form-row">
              <label>First name<input type="text" name="firstName" autoComplete="given-name" required /></label>
              <label>Last name<input type="text" name="lastName" autoComplete="family-name" required /></label>
            </div>
            <div className="form-row">
              <label>Email<input type="email" name="email" autoComplete="email" required /></label>
              <label>Organisation<input type="text" name="organisation" autoComplete="organization" /></label>
            </div>
            <label>Enquiry type
              <select name="enquiryType" defaultValue="">
                <option value="" disabled>Select one…</option>
                <option>Trade or corridor partnership</option>
                <option>Inspector or terminal</option>
                <option>Token enquiry</option>
                <option>Press or media</option>
                <option>Security disclosure</option>
                <option>Other</option>
              </select>
            </label>
            <label>Message<textarea name="message" rows={5} required /></label>
            <p className="small muted">We use your details only to reply to your enquiry. The form is delivered by our form provider, Formspree. See our <Link href="/privacy">privacy notice</Link>.</p>
            <button type="submit" className="btn btn-primary btn-lg" disabled={contactSending}>{contactSending ? "Sending…" : "Send enquiry"}</button>
            {contactStatus && <div className={`form-status ${contactStatus.kind === "error" ? "error" : ""}`} role="status">{contactStatus.text}</div>}
          </form>
        </div>
      </section>
    </Layout>
  );
}
