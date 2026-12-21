import Link from "next/link";
import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Seo from "../components/Seo";
import { CONTRACTS, SITE, lockUrl, shortAddr } from "../lib/site";

// Version and status. Update the date and the "Before you read" box whenever a
// fact below changes on-chain.
const VERSION = "2.5";
const UPDATED = "22 December 2026";

const TOC = [
  { id: "abstract", title: "A settlement layer for physical commodity trade" },
  { id: "introduction", title: "How commodity trade settles today", children: [
    { id: "instruments", title: "Letters of credit and documentary collections" },
    { id: "documents", title: "The document problem" },
    { id: "fraud", title: "Fraud and duplicate financing" },
    { id: "prior", title: "Earlier attempts: consortium ledgers" },
  ]},
  { id: "design", title: "CrossLedger design", children: [
    { id: "principles", title: "Design principles" },
    { id: "participants", title: "Participants" },
    { id: "registry", title: "The document registry" },
    { id: "escrow", title: "Conditional escrow" },
    { id: "attestations", title: "Inspection attestations" },
    { id: "lifecycle", title: "A trade, end to end" },
    { id: "disputes", title: "Disputes" },
    { id: "privacy", title: "Privacy and data" },
    { id: "legal-effect", title: "Legal effect of electronic records" },
  ]},
  { id: "token", title: "The CLXT token", children: [
    { id: "token-facts", title: "On-chain facts" },
    { id: "utility", title: "Intended utility" },
    { id: "allocation", title: "Allocation" },
    { id: "supply", title: "Token contract and supply" },
    { id: "presale", title: "Presale" },
    { id: "presale-contracts", title: "Presale contracts" },
  ]},
  { id: "business", title: "Business model" },
  { id: "roadmap", title: "Status and roadmap" },
  { id: "team", title: "Team" },
  { id: "regulatory", title: "Regulatory position and restrictions" },
  { id: "risks", title: "Risk factors" },
  { id: "conclusion", title: "Conclusion" },
  { id: "notes", title: "Notes and references" },
];

const flatIds = TOC.flatMap((s) => [s.id, ...(s.children || []).map((c) => c.id)]);

function useActiveSection() {
  const [active, setActive] = useState(flatIds[0]);
  useEffect(() => {
    // The active entry is the last heading that has scrolled past the header.
    const els = flatIds.map((id) => document.getElementById(id)).filter(Boolean);
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = els[0]?.id;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= 120) current = el.id;
        else break;
      }
      if (current) setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);
  return active;
}

function Toc({ active }) {
  return (
    <ol>
      {TOC.map((s) => (
        <li key={s.id}>
          <a href={`#${s.id}`} className={active === s.id ? "active" : ""}>{s.title}</a>
          {s.children && (
            <ol>
              {s.children.map((c) => (
                <li key={c.id}><a href={`#${c.id}`} className={active === c.id ? "active" : ""}>{c.title}</a></li>
              ))}
            </ol>
          )}
        </li>
      ))}
    </ol>
  );
}

const Fn = ({ n }) => <sup><a href={`#fn-${n}`} id={`ref-${n}`} aria-label={`Note ${n}`}>[{n}]</a></sup>;
const Addr = ({ a, kind = "address" }) => (
  <a href={`https://etherscan.io/${kind}/${a}`} target="_blank" rel="noopener"><code>{shortAddr(a)}</code></a>
);

function ArchitectureDiagram() {
  return (
    <figure className="diagram" aria-labelledby="fig1">
      <svg viewBox="0 0 760 340" role="img" aria-label="CrossLedger architecture: off-chain documents and inspectors feed hashes and signed attestations into the registry and escrow contracts on Ethereum">
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path className="arrow" d="M0,0 L10,5 L0,10 z" /></marker>
          <marker id="ahh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path className="arrow-hl" d="M0,0 L10,5 L0,10 z" /></marker>
        </defs>
        <text x="20" y="28" fontSize="13" fontWeight="700" className="muted-text">OFF-CHAIN</text>
        <text x="410" y="28" fontSize="13" fontWeight="700" className="muted-text">ETHEREUM MAINNET</text>
        <line x1="385" y1="16" x2="385" y2="324" className="edge" strokeDasharray="4 5" />

        <rect className="box" x="20" y="48" width="160" height="58" rx="10" />
        <text x="100" y="73" fontSize="14" fontWeight="700" textAnchor="middle">Seller / buyer</text>
        <text x="100" y="92" fontSize="12" textAnchor="middle" className="muted-text">contract, invoice, B/L</text>

        <rect className="box" x="20" y="140" width="160" height="58" rx="10" />
        <text x="100" y="165" fontSize="14" fontWeight="700" textAnchor="middle">Inspector</text>
        <text x="100" y="184" fontSize="12" textAnchor="middle" className="muted-text">quantity and quality</text>

        <rect className="box" x="20" y="232" width="160" height="58" rx="10" />
        <text x="100" y="257" fontSize="14" fontWeight="700" textAnchor="middle">Document store</text>
        <text x="100" y="276" fontSize="12" textAnchor="middle" className="muted-text">encrypted originals</text>

        <rect className="box-hl" x="410" y="48" width="170" height="70" rx="10" />
        <text x="495" y="77" fontSize="14" fontWeight="700" textAnchor="middle">Document registry</text>
        <text x="495" y="97" fontSize="12" textAnchor="middle" className="muted-text">hash · type · trade · signer</text>

        <rect className="box-hl" x="410" y="160" width="170" height="70" rx="10" />
        <text x="495" y="189" fontSize="14" fontWeight="700" textAnchor="middle">Conditional escrow</text>
        <text x="495" y="209" fontSize="12" textAnchor="middle" className="muted-text">USDT / USDC held per trade</text>

        <rect className="box" x="610" y="160" width="130" height="70" rx="10" />
        <text x="675" y="189" fontSize="14" fontWeight="700" textAnchor="middle">Seller wallet</text>
        <text x="675" y="209" fontSize="12" textAnchor="middle" className="muted-text">released funds</text>

        <rect className="box" x="410" y="262" width="170" height="52" rx="10" />
        <text x="495" y="293" fontSize="14" fontWeight="700" textAnchor="middle">CLXT (fees, bonds)</text>

        <path className="edge" d="M180 77 H 404" markerEnd="url(#ah)" />
        <text x="292" y="69" fontSize="12" textAnchor="middle" className="muted-text">document hashes</text>
        <path className="edge" d="M180 169 C 290 169, 300 195, 404 195" markerEnd="url(#ah)" />
        <text x="292" y="160" fontSize="12" textAnchor="middle" className="muted-text">signed attestation</text>
        <path className="edge" d="M100 232 V 204" markerEnd="url(#ah)" strokeDasharray="3 4" />
        <path className="edge-hl" d="M495 118 V 154" markerEnd="url(#ahh)" />
        <text x="503" y="141" fontSize="12" className="muted-text">conditions met?</text>
        <path className="edge-hl" d="M580 195 H 604" markerEnd="url(#ahh)" />
        <path className="edge" d="M495 230 V 256" markerEnd="url(#ah)" strokeDasharray="3 4" />
      </svg>
      <figcaption id="fig1">Figure 1. Documents never go on-chain; their fingerprints do. Escrow releases when the registry and a signed inspection attestation satisfy the trade&apos;s conditions.</figcaption>
    </figure>
  );
}

function EscrowStates() {
  const s = [
    ["Created", 20], ["Funded", 150], ["Documents lodged", 280], ["Inspected", 430], ["Released", 570],
  ];
  return (
    <figure className="diagram" aria-labelledby="fig2">
      <svg viewBox="0 0 700 200" role="img" aria-label="Escrow states: Created, Funded, Documents lodged, Inspected, Released; with Disputed and Refunded branches">
        <defs>
          <marker id="a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path className="arrow" d="M0,0 L10,5 L0,10 z" /></marker>
        </defs>
        {s.map(([label, x], i) => (
          <g key={label}>
            <rect className={i === 4 ? "box-hl" : "box"} x={x} y="40" width={i === 2 ? 128 : 108} height="44" rx="22" />
            <text x={x + (i === 2 ? 64 : 54)} y="67" fontSize="13" fontWeight="700" textAnchor="middle">{label}</text>
          </g>
        ))}
        <path className="edge" d="M128 62 H 144" markerEnd="url(#a2)" />
        <path className="edge" d="M258 62 H 274" markerEnd="url(#a2)" />
        <path className="edge" d="M408 62 H 424" markerEnd="url(#a2)" />
        <path className="edge" d="M538 62 H 564" markerEnd="url(#a2)" />
        <rect className="box" x="300" y="138" width="108" height="44" rx="22" />
        <text x="354" y="165" fontSize="13" fontWeight="700" textAnchor="middle">Disputed</text>
        <rect className="box" x="470" y="138" width="108" height="44" rx="22" />
        <text x="524" y="165" fontSize="13" fontWeight="700" textAnchor="middle">Refunded</text>
        <path className="edge" d="M344 84 V 132" markerEnd="url(#a2)" />
        <path className="edge" d="M470 84 C 470 110, 380 110, 370 132" markerEnd="url(#a2)" />
        <path className="edge" d="M408 160 H 464" markerEnd="url(#a2)" />
        <path className="edge" d="M408 150 C 500 120, 600 120, 620 90" markerEnd="url(#a2)" />
        <text x="96" y="132" fontSize="12" className="muted-text">deadline missed</text>
        <path className="edge" d="M204 84 C 204 150, 420 190, 470 172" markerEnd="url(#a2)" strokeDasharray="3 4" />
      </svg>
      <figcaption id="fig2">Figure 2. Escrow lifecycle. Funds move only forward to release, or sideways to dispute and refund. No party can withdraw funds unilaterally once a trade is funded.</figcaption>
    </figure>
  );
}

export default function Whitepaper() {
  const active = useActiveSection();

  return (
    <Layout>
      <Seo
        title="CrossLedger Whitepaper | Settlement Infrastructure for Commodity Trade"
        description="The CrossLedger whitepaper: a document registry, conditional escrow and inspection attestations for cross-border commodity trade, and the CLXT token."
        path="/whitepaper"
        type="article"
        jsonLd={{
          "@context": "https://schema.org", "@type": "TechArticle",
          headline: "CrossLedger Whitepaper", version: VERSION, dateModified: "2026-10-06",
          author: { "@type": "Organization", name: "GDN Group" },
          publisher: { "@type": "Organization", name: "GDN Enterprise Pty Ltd" },
          url: `${SITE.url}/whitepaper`,
        }}
      />
      <div className="container">
        <div className="doc">
          <article>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">crossledger.trade</Link><span>/</span><span aria-current="page">Whitepaper</span>
            </nav>
            <h1 className="doc-title">CrossLedger Whitepaper</h1>
            <div className="doc-meta">
              <span>Version {VERSION}</span><span>Updated {UPDATED}</span><span>GDN Group</span><span>~25 min read</span>
            </div>
            <div className="doc-tools">
              <a className="btn btn-outline" href="/CrossLedger-CLXT-Whitepaper.pdf" target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" /></svg>
                Download PDF
              </a>
              <button type="button" className="btn btn-outline" onClick={() => window.print()}>Print</button>
            </div>


            <div className="mobile-toc">
              <details><summary>On this page</summary><Toc active={active} /></details>
            </div>

            <div className="prose">
              <div className="callout">
                <span className="badge-outline">Before you read</span>
                <h2 style={{ marginTop: 14 }}>What is true today</h2>
                <p>CrossLedger has moved from paper to execution. The CLXT token is live on Ethereum and trades on MintMe, the client portal at <a href={SITE.portal}>app.crossledger.trade</a> is onboarding companies, and Hashlock has completed its audit of the token and presale contracts, confirming to GDN that it found no issues. The platform contracts are audited next, and comfort letters and trade instruments open only after that, so no commercial trade has settled yet. This paper separates what exists from what is planned, and says which is which.</p>
                <p><strong>CLXT is <Addr a={CONTRACTS.clxt} kind="token" /></strong>, the standard OpenZeppelin ERC-20 (see <a href="#supply">Token contract and supply</a>). The presale closed on 13 December 2026. CLXT is now bought on MintMe, an independent exchange: see <Link href="/token#buy">how to buy CLXT</Link>. Check the contract address first, and never send funds to a person or a private wallet to buy CLXT.</p>
                <div className="actions">
                  <Link href="/token#buy" className="btn btn-primary">How to buy CLXT →</Link>
                  <Link href="/how-it-works" className="btn btn-outline">How CrossLedger works</Link>
                </div>
                <div className="callout-inner">
                  <h4>What changed since version 1.0 (March 2026)</h4>
                  <ul>
                    <li>Total supply corrected to 1,000,000,000 CLXT, the figure in the deployed contract (v1.0 said 980,000,000).</li>
                    <li>The &quot;US$13.50 launch target&quot; and all projected listing prices are withdrawn. CrossLedger publishes no price targets.</li>
                    <li>Presale mechanics now describe the deployed contract (instant delivery, owner-set rate), not the claim-based design v1.0 described.</li>
                    <li>Earlier token and presale contracts replaced with standard, verified code.</li>
                    <li>Version 2.1 (5 October 2026): the corrected presale contract is deployed, verified and funded, and purchases have reopened.</li>
                    <li>Regulatory section rewritten.</li>
                    <li>6 October 2026: GDN received Australian legal advice and Australian residents may now take part in the presale.</li>
                    <li>6 October 2026: 600,000,000 CLXT (60% of supply) locked in public, non-cancelable vesting; token contract ownership renounced; two retired presale contracts switched off and emptied.</li>
                    <li>Version 2.2 (13 October 2026): CLXT moved to a new, standard token contract with a fixed supply and no owner, with the vesting locks re-created on the same amounts and dates, and the presale moved to the new token.</li>
                    <li>Version 2.3 (8 November 2026): status updated. The client portal is live for onboarding, the deal workflow is built, and Hashlock&apos;s independent audit of the token and presale contracts is under way.</li>
                    <li>Version 2.4 (20 December 2026): status updated. The presale closed on 13 December 2026, CLXT has traded on MintMe since 14 December, and Hashlock has completed its audit of the token and presale contracts. Up to 2,000,000 unsold presale tokens are set aside for the CLXT Holder Bonus.</li>
                    <li>Version 2.5 (22 December 2026): the CLXT Holder Bonus opened on 22 December 2026, and all 20,000,000 unsold presale tokens are now set aside for it.</li>
                  </ul>
                </div>
              </div>

              <h2 id="abstract">A settlement layer for physical commodity trade</h2>
              <p>A cargo of diesel, sugar or copper concentrate is paid for against paper. A bill of lading, an inspection certificate, an invoice and a dozen supporting documents travel by courier between banks in different countries while the goods travel by sea. Payment waits for the paper. When the paper is late, wrong or forged, everyone waits longer, and sometimes the money goes to the wrong party.</p>
              <p>CrossLedger is infrastructure to change the order of operations. Trade documents are fingerprinted and registered on a public ledger the moment they are issued. Payment is held in a programmable escrow that releases when the registered documents and a signed inspection result satisfy the conditions both parties agreed in advance. The buyer knows the money moves only on proof; the seller knows the money is already there.</p>
              <p>None of this needs a new cryptocurrency for settlement. Trades settle in dollar stablecoins. The CLXT token has a narrower job: it pays platform fees and, in a later phase, bonds the inspectors and verifiers whose signatures release funds. This paper describes the problem, the design, the token, the current state of the deployed contracts, and the risks.</p>

              <h2 id="introduction">How commodity trade settles today</h2>
              <h3 id="instruments">Letters of credit and documentary collections</h3>
              <p>Cross-border commodity sales are usually paid in one of three ways. On <em>open account</em> the seller ships and trusts the buyer to pay. With a <em>documentary collection</em>, banks exchange documents for payment but give no guarantee. With a <em>documentary letter of credit</em> (LC), the buyer&apos;s bank undertakes to pay the seller if, and only if, the seller presents documents that comply with the credit&apos;s terms, under the ICC&apos;s Uniform Customs and Practice for Documentary Credits (UCP 600).<Fn n={1} /></p>
              <p>The LC is the workhorse of bulk commodity trade because it replaces counterparty risk with bank risk. It is also slow and expensive. Banks examine documents, not goods; a discrepancy in a date or a port name can block payment even when the cargo is perfect. Settlement commonly takes 5 to 14 business days after presentation, and LC issuance, confirmation and negotiation fees for emerging-market trades often total 1 to 3 percent of transaction value.</p>
              <p>For small and mid-sized exporters the problem is access, not just cost. The Asian Development Bank estimates the global trade finance gap, meaning requests for trade finance that banks decline, at US$2.5 trillion, with small firms bearing a disproportionate share of rejections.<Fn n={2} /></p>

              <h3 id="documents">The document problem</h3>
              <p>A single international shipment can involve dozens of parties and documents. The ICC Digital Standards Initiative estimates that one transaction can require up to 36 original documents and 240 copies.<Fn n={3} /> Most are still paper or unstructured PDF, issued by different organisations on different systems. Each party reconciles them by hand against its own records.</p>
              <p>The bill of lading matters most, because for most of trade history possession of the paper original has meant control of the goods. That is why it travels by courier, why it can be lost, and why the industry has relied on letters of indemnity to release cargo without it, shifting risk rather than removing it.</p>

              <h3 id="fraud">Fraud and duplicate financing</h3>
              <p>Because no shared record says which documents exist and who has relied on them, the same cargo can be financed more than once. In the 2014 Qingdao port case, metal stocks were pledged to multiple lenders using duplicate warehouse receipts. In 2020 the Singapore oil trader Hin Leong collapsed owing banks about US$3.5 billion, and criminal charges of forgery and cheating followed.<Fn n={4} /> In both cases each lender held documents that looked valid in isolation. A common registry that every financier checks before advancing funds would have shown the duplication.</p>
              <p>GDN Group meets the everyday version of this problem on its own trade desk: counterparties offering cargoes they do not control, supported by documents that do not survive verification. CrossLedger began as the tool the desk needed.</p>

              <h3 id="prior">Earlier attempts: consortium ledgers</h3>
              <p>The idea is not new, and the history is instructive. Between 2017 and 2023 several bank- and carrier-led consortia built permissioned blockchain networks for trade: we.trade, Marco Polo, Contour and the Maersk and IBM TradeLens platform. All four have since closed or become insolvent.<Fn n={5} /></p>
              <p>Their technology broadly worked. What failed was the network: each needed every bank, carrier and trader to join one private system, on terms set by competitors, before it delivered value to anyone. CrossLedger draws three lessons from this. Use a public, neutral chain that nobody has to be invited onto. Deliver value to a single trade between two parties, before any network effect. And start from a trading desk with real cargoes rather than a consortium with a mandate.</p>

              <h2 id="design">CrossLedger design</h2>
              <ArchitectureDiagram />

              <h3 id="principles">Design principles</h3>
              <ul>
                <li><strong>Fingerprints, not documents.</strong> Only cryptographic hashes and minimal metadata are written on-chain. Commercial documents stay private.</li>
                <li><strong>Stablecoin settlement.</strong> Trades settle in USDT or USDC. Neither party takes price exposure to CLXT.</li>
                <li><strong>Conditions agreed up front.</strong> Release rules are fixed when the escrow is created and cannot be changed by one party afterwards.</li>
                <li><strong>Named, accountable signers.</strong> Releases depend on identified inspectors and parties whose signing keys are bound to verified identities, not on anonymous oracles.</li>
                <li><strong>Exit to the real world.</strong> Every trade keeps a governing-law contract and a dispute path that works without the platform.</li>
              </ul>

              <h3 id="participants">Participants</h3>
              <div className="table-wrap">
                <table className="data">
                  <thead><tr><th>Role</th><th>What they do on CrossLedger</th></tr></thead>
                  <tbody>
                    <tr><td>Seller</td><td>Creates the trade, registers commercial and shipping documents, receives released funds.</td></tr>
                    <tr><td>Buyer</td><td>Accepts terms, funds escrow in stablecoins, can raise a dispute before release.</td></tr>
                    <tr><td>Inspector</td><td>Independent surveyor (for example SGS, Intertek, Bureau Veritas, Saybolt) who signs a quantity and quality attestation.</td></tr>
                    <tr><td>Financier (optional)</td><td>Checks the registry before advancing funds against a cargo; can be named as payee.</td></tr>
                    <tr><td>Arbitrator</td><td>Named in the trade terms; resolves disputes and directs release or refund.</td></tr>
                  </tbody>
                </table>
              </div>
              <p>Participants are onboarded through know-your-customer and know-your-business checks run by a regulated third-party provider. The contracts record only that a wallet has passed verification, never who it belongs to.</p>

              <h3 id="registry">The document registry</h3>
              <p>When a document is issued, its SHA-256 hash is written to the registry with a document type (contract, invoice, bill of lading, certificate of origin, inspection report and so on), the trade it belongs to, the submitting wallet and a timestamp. Anyone holding the original can later prove it is the registered version by hashing it again. Any change to a single character produces a different hash.</p>
              <p>Two properties follow. First, <em>uniqueness</em>: the registry refuses a hash that is already registered, so the same file cannot be presented twice without the conflict showing. A hash only matches an identical file, though: a rescanned or edited copy of the same bill of lading produces a different hash. Stronger protection therefore keys each entry to issuer-authenticated identifiers, such as the bill of lading number and the carrier that issued it, and records each financing against them. That identifier layer is part of the planned design and is not yet built. Second, <em>provenance</em>: each entry shows which identified party submitted it and when, and verifiers can mark entries verified, rejected or revoked.</p>

              <h3 id="escrow">Conditional escrow</h3>
              <p>Each trade has its own escrow. The seller creates it with the amount, the stablecoin, the required documents, the inspection requirement, a delivery deadline and the arbitrator. The buyer funds it. From that point neither party can withdraw funds alone.</p>
              <EscrowStates />
              <p>Release happens when every required document is registered and verified and the inspection attestation reports results inside the agreed tolerances. If the deadline passes without the conditions being met, the buyer can reclaim the funds. Either party can raise a dispute before release, which freezes the escrow until the named arbitrator rules.</p>
              <p>The platform fee, targeted at 0.2 to 0.4 percent of trade value, is charged when the escrow is funded, with a discount when paid in CLXT. These are design targets, not rates CrossLedger has achieved in operation.</p>

              <h3 id="attestations">Inspection attestations</h3>
              <p>The weakest point of any on-chain settlement system is the bridge to physical reality: something has to tell the contract that the goods exist and match the contract. CrossLedger does not pretend this can be made trustless. Instead it makes it accountable. The inspector already trusted by both parties signs a structured attestation (quantity, quality parameters, location, time, certificate reference) with a key registered to their verified identity. The escrow checks the signature and compares the reported values against the trade&apos;s tolerances.</p>
              <p>In a later phase, inspectors and verifiers will post a CLXT bond that can be forfeited if an attestation is shown to be false. That gives the token a security role tied to real activity, and gives the parties recourse beyond reputation.</p>

              <h3 id="lifecycle">A trade, end to end</h3>
              <p>Consider a 30,000 metric tonne in-tank sale of EN590 diesel at a storage terminal, paid on a dip test with title passing at injection into the buyer&apos;s tank, a structure GDN&apos;s desk uses in practice.</p>
              <ol>
                <li>The seller creates the trade: quantity and tolerance, price, USDT as settlement asset, required documents (sale contract, tank receipt, commercial invoice, inspection certificate), a 10-day deadline, and a named arbitrator. The contract&apos;s hash is registered.</li>
                <li>The buyer reviews the terms and funds the escrow. The seller can now see the money is committed.</li>
                <li>The seller registers the tank receipt and invoice. The registry confirms neither has been registered before.</li>
                <li>The independent inspector dips the tank, tests the product against the EN590 specification and signs an attestation of volume and quality.</li>
                <li>The escrow verifies the inspector&apos;s signature and checks the results against the contract. All conditions are met, so funds release to the seller in the same transaction, and the terminal is instructed to transfer title on injection.</li>
              </ol>
              <p>The same sequence under a letter of credit involves an issuing bank, an advising bank, often a confirming bank, a courier and a document examination that can take days after the product has already moved.</p>

              <h3 id="disputes">Disputes</h3>
              <p>A dispute freezes the escrow. The arbitrator named in the trade terms, initially an independent trade arbitration professional and later a panel of bonded verifiers, reviews the registered documents and evidence and directs a full release, a full refund or a split. Arbitration is backed by the trade&apos;s governing-law contract, so the on-chain ruling and the legal position point the same way.</p>

              <h3 id="privacy">Privacy and data</h3>
              <p>Prices, counterparties and volumes are commercially sensitive. CrossLedger writes no documents or party names to the public chain. Originals are stored encrypted off-chain and shared only with the parties to the trade, and registry entries are hashes, document types, trade identifiers and wallet addresses. Personal data from identity checks stays with the regulated verification provider.</p><p>Settlement itself is not private. Escrow funding and release amounts, and the wallet addresses involved, are public on Ethereum and can be linked by anyone who learns which wallet belongs to which party. Participants who need payment confidentiality should use dedicated settlement wallets, and a confidential settlement option is a later-phase research item, not a current feature.</p>

              <h3 id="legal-effect">Legal effect of electronic records</h3>
              <p>A registry entry is evidence; it is not, on its own, a negotiable document of title. The law is moving to recognise electronic equivalents. UNCITRAL&apos;s Model Law on Electronic Transferable Records (2017) sets out when an electronic record can function like a paper bill of lading, and the United Kingdom&apos;s Electronic Trade Documents Act 2023 and Singapore&apos;s amended Electronic Transactions Act give that effect in law.<Fn n={6} /> CrossLedger is designed to work alongside paper and electronic bills of lading issued on recognised platforms, registering their fingerprints rather than replacing them, until the legal framework in each corridor supports more.</p>

              <h2 id="token">The CLXT token</h2>
              <h3 id="token-facts">On-chain facts</h3>
              <p>The following figures were read from Ethereum mainnet on {UPDATED}.</p>
              <div className="table-wrap">
                <table className="data">
                  <tbody>
                    <tr><td>Name / symbol</td><td>CrossLedger Token (CLXT)</td></tr>
                    <tr><td>Standard</td><td>ERC-20, 18 decimals</td></tr>
                    <tr><td>Token contract</td><td><Addr a={CONTRACTS.clxt} kind="token" /> (source verified on Etherscan; unmodified OpenZeppelin ERC-20)</td></tr>
                    <tr><td>Earlier contract (retired)</td><td><Addr a={CONTRACTS.clxtRetired} kind="token" />, replaced on 13 October 2026 (see <a href="#supply">Token contract and supply</a>)</td></tr>
                    <tr><td>Supply</td><td>1,000,000,000 CLXT, created once at deployment and sent to the owner address. Fixed: the contract has no mint function</td></tr>
                    <tr><td>Transfers</td><td>Always enabled; no pause, blocklist or transfer fee</td></tr>
                    <tr><td>Token contract owner</td><td>None. The contract has no owner and no admin functions</td></tr>
                    <tr><td>Owner and treasury address</td><td><Addr a={CONTRACTS.owner} /></td></tr>
                    <tr><td>Locked in vesting</td><td>600,000,000 CLXT (60%) in three non-cancelable Sablier streams; see <a href="#allocation">Allocation</a></td></tr>
                    <tr><td>Held by owner address, unlocked</td><td>363,999,850 CLXT (36.4%) on 20 December 2026; see <Link href="/token">every holder</Link></td></tr>
                    <tr><td>Held by V2 presale contract (closed, unsold)</td><td>20,000,000 CLXT, part of the 15% strategic allocation. All of it is set aside for the <Link href="/holder-bonus">CLXT Holder Bonus</Link> of December 2026 to April 2027; anything left goes back to GDN&apos;s treasury</td></tr>
                    <tr><td>Retired presale contracts</td><td>V1, an earlier unused presale and the V2 contract on the original token, all switched off and emptied</td></tr>
                    <tr><td>Escrow contract</td><td><Addr a={CONTRACTS.escrow} /> (first version; not independently audited, not in commercial use)</td></tr>
                  </tbody>
                </table>
              </div>

              <h3 id="utility">Intended utility</h3>
              <p>CLXT is designed for three uses on the platform. None is live yet.</p>
              <ul>
                <li><strong>Fees.</strong> Platform fees can be paid in CLXT at a discount to paying in stablecoins.</li>
                <li><strong>Verifier bonds.</strong> Inspectors, verifiers and arbitrators post CLXT as a bond that can be forfeited for false attestations or rulings.</li>
                <li><strong>Governance (later phase).</strong> Holders may vote on fee schedules and corridor priorities once the platform is operating.</li>
              </ul>
              <p>CLXT is not a settlement currency for trades, does not represent a share of GDN Group or of platform revenue, and carries no right to dividends, interest or redemption.</p>

              <h3 id="allocation">Allocation</h3>
              <div className="table-wrap">
                <table className="data">
                  <thead><tr><th>Category</th><th className="num">Share</th><th className="num">CLXT</th><th>Purpose</th></tr></thead>
                  <tbody>
                    <tr><td>Ecosystem and trade incentives</td><td className="num">35%</td><td className="num">350,000,000</td><td>Rebates for early trades, corridor onboarding, verifier incentives. Locked: nothing released until 6 April 2027, then linear to 6 October 2029 (<a href={lockUrl(1797)} target="_blank" rel="noopener">Sablier #1797</a>)</td></tr>
                    <tr><td>Treasury and compliance</td><td className="num">20%</td><td className="num">200,000,000</td><td>Licensing, audits, legal, operating reserve</td></tr>
                    <tr><td>Founders and team</td><td className="num">15%</td><td className="num">150,000,000</td><td>Locked: nothing released until 6 October 2027, then linear to 6 October 2029 (<a href={lockUrl(1798)} target="_blank" rel="noopener">Sablier #1798</a>)</td></tr>
                    <tr><td>Strategic investors (includes public presale)</td><td className="num">15%</td><td className="num">150,000,000</td><td>A 125,001,000 CLXT strategic allocation, held unlocked in the owner address since the 13 October 2026 migration, and the public presale, which closed on 13 December 2026</td></tr>
                    <tr><td>Exchange and liquidity</td><td className="num">10%</td><td className="num">100,000,000</td><td>Liquidity pools and market-making at listing. Timelocked until 6 October 2027 (<a href={lockUrl(1799)} target="_blank" rel="noopener">Sablier #1799</a>)</td></tr>
                    <tr><td>Operations and partnerships</td><td className="num">5%</td><td className="num">50,000,000</td><td>Integrations and commercial partnerships</td></tr>
                  </tbody>
                </table>
              </div>
              <p><strong>60% of supply is locked on-chain.</strong> The ecosystem, team and liquidity allocations, 600,000,000 CLXT in total, sit in three Sablier vesting streams that cannot be cancelled by GDN or anyone else. The schedules were set on 6 October 2026, and the streams were re-created on the new token on 13 October 2026 with the same amounts and dates. They pay back to the owner address only on the schedules above. The treasury, compliance, operations and strategic allocations are held, unlocked, in the owner address. Holdings and locks are summarised on the <Link href="/token">Token facts</Link> page.</p>

              <h3 id="supply">Token contract and supply</h3>
              <p>CLXT was first issued at <Addr a={CONTRACTS.clxtRetired} kind="token" />, a contract that also carried a staking feature and an owner-controlled trading switch. Neither is needed for CLXT&apos;s role, and staking was never used: the contract emitted no staking event in its lifetime.</p>
              <p>Because that contract could not be changed, on 13 October 2026 CLXT was reissued as a new contract, <Addr a={CONTRACTS.clxt} kind="token" />: the unmodified OpenZeppelin ERC-20, with all 1,000,000,000 tokens created once at deployment, no owner, no mint function, no staking, no pause and no fees. Its total supply is the actual supply.</p>
              <p>How balances were handled. The three vesting locks were re-created on the new token with the same amounts and release dates (Sablier #1797, #1798 and #1799, replacing #1783, #1784 and #1785, which remain locked on the retired token). The presale moved to the same verified contract code on the new token and was funded with the same 20,000,000 CLXT. No other balances were carried over: wallets outside the owner address that held the original token, including the strategic allocation wallet, received no new CLXT, and the equivalent amount is part of the owner address&apos;s unlocked balance. No purchase was ever completed through a presale contract for the original token.</p>
              <p>Every step was rehearsed on a copy of Ethereum mainnet before it was signed, and the resulting state was checked on-chain afterwards. That was an internal review, not an independent audit.</p>

              <h3 id="presale">Presale</h3>
              <p>The public presale ran at the Stage 1 price and closed on 13 December 2026. It offered CLXT for USDT on Ethereum through a contract that delivers tokens to the buyer in the same transaction. Stages 2 to 4 were not held. The published plan had four stages:</p>
              <div className="table-wrap">
                <table className="data">
                  <thead><tr><th>Stage</th><th className="num">Price per CLXT</th><th className="num">CLXT per USDT</th><th className="num">Planned allocation</th></tr></thead>
                  <tbody>
                    <tr><td>Stage 1</td><td className="num">US$0.10</td><td className="num">10</td><td className="num">5,000,000</td></tr>
                    <tr><td>Stage 2</td><td className="num">US$0.20</td><td className="num">5</td><td className="num">5,000,000</td></tr>
                    <tr><td>Stage 3</td><td className="num">US$0.25</td><td className="num">4</td><td className="num">4,000,000</td></tr>
                    <tr><td>Stage 4</td><td className="num">US$0.50</td><td className="num">2</td><td className="num">3,000,000</td></tr>
                  </tbody>
                </table>
              </div>
              <p>Be clear about what the contract enforces. It sells at a single rate set by the owner; it does not enforce stage allocations or move between stages automatically. The owner can change the rate, minimum purchase and treasury, pause the sale and withdraw unsold tokens. The contract also enforces a minimum purchase on-chain. Stage pricing is a commitment by GDN, not a property of the code. The four stages total 17,000,000 CLXT, while V2 was funded with 20,000,000 CLXT. The additional 3,000,000 CLXT has no allocation in the published stage plan. The strategic allocation (125,001,000 CLXT, now in the owner address) and the V2 funding total 145,001,000 CLXT, compared with the planned 150,000,000 CLXT strategic allocation; the allocation of the remaining 4,999,000 CLXT is not specified here.</p>
              <p>Each stage price is a sale price, not a valuation. CrossLedger publishes no target price or expected return, and nothing guarantees that CLXT will trade at or above the price paid. CLXT has traded on MintMe, an independent exchange, since 14 December 2026: see <Link href="/token#market">where CLXT trades</Link>.</p>

              <h3 id="presale-contracts">Presale contracts</h3>
              <p>The presale contract, CLXPresaleV2, closed on 13 December 2026. It makes its token calls through a wrapper that works with both standard tokens and mainnet USDT, which returns no value from <code>transferFrom</code>. It enforces a minimum purchase on-chain and takes a buyer-set minimum output, so a pending purchase reverts rather than fill at a worse rate if the owner changes the rate first. In a mainnet-fork test it completed a 200 USDT purchase, paying the treasury and delivering 2,000 CLXT to the buyer, and rolled back every failure case tested. Its source is verified on Etherscan as an exact match.</p>
              <p>Earlier presale contracts, <Addr a={CONTRACTS.presaleV1} /> and <Addr a={CONTRACTS.presaleLegacy} />, were retired and emptied on 6 October 2026, and the first deployment of V2 on the earlier token, <Addr a={CONTRACTS.presaleV2Retired} />, on 13 October 2026. None of them completed a purchase or holds funds. Do not send funds to them.</p>

              <h2 id="business">Business model</h2>
              <p>CrossLedger earns revenue from use, not from token sales.</p>
              <ul>
                <li><strong>Instrument fees</strong> under the <a href={`${SITE.portal}/fees`}>published schedule</a>: CrossLedger Credit 0.25% of face value, Standby 0.50% a year of tenor, Escrow 0.15% of the amount held and Comfort Letter 0.10% of the amount locked, with a minimum of US$250 each. Nothing is charged until instruments open.</li>
                <li><strong>Document registration</strong> fees for financiers and parties registering documents outside a CrossLedger escrow.</li>
                <li><strong>Registry checks</strong> for banks and trade financiers who query the registry before funding a cargo.</li>
                <li><strong>Enterprise integration</strong> for traders and terminals connecting their own systems.</li>
              </ul>
              <p>GDN Group&apos;s trade desk, active in refined petroleum products, sugar and agricultural commodities across Asia-Pacific, the Middle East and the Americas, provides the first trades. The platform has to earn its place on that desk before it asks anyone else to use it.</p>

              <h2 id="roadmap">Status and roadmap</h2>
              <div className="table-wrap">
                <table className="data">
                  <thead><tr><th>Component</th><th>Status at {UPDATED}</th></tr></thead>
                  <tbody>
                    <tr><td>CLXT token</td><td>Live. Standard OpenZeppelin ERC-20 with a fixed supply and no owner, deployed on 13 October 2026. Source verified on Etherscan.</td></tr>
                    <tr><td>Token ownership and vesting</td><td>The token contract has no owner. 60% of supply is locked in non-cancelable vesting, on the schedules set on 6 October 2026.</td></tr>
                    <tr><td>Presale</td><td>Closed on 13 December 2026. Source verified on Etherscan; the 20,000,000 CLXT it was funded with remain in the contract.</td></tr>
                    <tr><td>Exchange trading</td><td>On MintMe, an independent exchange, since 14 December 2026: CLXT/USDT, CLXT/ETH and CLXT/MINTME.</td></tr>
                    <tr><td>Client portal</td><td>Live at app.crossledger.trade since 1 November 2026: applications, KYC and due diligence, sanctions screening and review for buyers, sellers, brokers, financiers, inspectors and arbitrators.</td></tr>
                    <tr><td>Deal workflow</td><td>Built: offers and counter-offers, document filing, inspection attestations, examination, disputes, company approvals and reports.</td></tr>
                    <tr><td>Platform contracts (Credit, Standby, Escrow, comfort letters)</td><td>Built. They open on Ethereum mainnet once they have been independently audited.</td></tr>
                    <tr><td>Token and presale audit</td><td>Completed. Hashlock has confirmed to GDN that it found no issues and that no further work is needed. The report link and Etherscan&apos;s audit marking are to follow.</td></tr>
                    <tr><td>Platform contract audit</td><td>Next. The platform contracts are audited before they hold third-party funds.</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="roadmap" style={{ marginTop: 24 }}>
                <div className="road"><div className="phase">PHASE 1 · DONE</div><h4>Foundation</h4><ul><li>✓ Token and presale contracts verified on Etherscan</li><li>✓ 60% of supply locked in vesting</li><li>✓ Australian legal advice received</li><li>✓ Client portal live: onboarding, KYC and sanctions screening</li><li>✓ Deal workflow built: offers, documents, inspection, examination and disputes</li><li>✓ Token and presale audit completed by Hashlock</li><li>✓ CLXT trading on MintMe</li></ul></div>
                <div className="road active"><div className="phase">PHASE 2 · NOW</div><h4>First trades</h4><ul><li>Platform contract audit, then deployment on Ethereum</li><li>Comfort letters and trade instruments open</li><li>Pilot trades on GDN&apos;s desk</li></ul></div>
                <div className="road"><div className="phase">PHASE 3</div><h4>Open corridors</h4><ul><li>Third-party traders onboarded</li><li>Verifier bonding in CLXT</li></ul></div>
                <div className="road"><div className="phase">PHASE 4</div><h4>Network</h4><ul><li>Bonded arbitration panel</li><li>Enterprise integrations</li><li>Governance for fee schedules</li><li>Additional corridors</li></ul></div>
              </div>
              <p>Phases are sequenced by readiness, not by date. Each starts only when the previous phase&apos;s deliverables exist and can be verified.</p>

              <h2 id="team">Team</h2>
              <p><strong>Guilherme (Gui) Di Nardo</strong>, Founder and CEO, Brisbane. Leads GDN Group&apos;s trading and advisory work across petroleum products, agricultural commodities and sovereign advisory engagements.</p>
              <p><strong>Tom Young</strong>, CTO. Leads smart-contract development and platform engineering across the token, presale and verification layers.</p>
              <p><strong>Fernando Nicola</strong>, United States commercial representative, Orlando. Commodity trading background with international energy trading houses, focused on North and Latin American markets.</p>
              <p><strong>Mathew Dunn</strong>, UAE and Gulf representative, Dubai. Leads Gulf relationships and blockchain integration for CrossLedger.</p>
              <p><strong>Marcos &quot;Kito&quot; Vianna</strong>, Brazil and South America representative, São Paulo. Over twenty years in trading, freight forwarding and port logistics.</p>

              <h2 id="regulatory">Regulatory position and restrictions</h2>
              <p>CrossLedger is a product of GDN Enterprise Pty Ltd (ACN {SITE.acn}), an Australian proprietary company registered with ASIC. GDN does not hold an Australian Financial Services Licence and is not an authorised representative of a licence holder.</p>
              <p>Australia is reforming the regulation of digital assets and digital asset platforms. GDN obtained Australian legal advice on CLXT and the presale and, on that advice, opened the presale to Australian residents on 6 October 2026. GDN still does not hold an Australian Financial Services Licence, and the classification of digital assets in Australia may change as the reforms proceed.</p>
              <p>CLXT is not offered to residents of Canada, the People&apos;s Republic of China, North Korea, Iran, Syria, Cuba, or any jurisdiction subject to comprehensive sanctions or where the offer would require a licence or registration GDN does not hold. CLXT is bought on MintMe, which applies its own terms and restrictions as well, and each participant remains responsible for confirming eligibility under their own law. At present no identity verification is applied beyond that IP-based screen. GDN intends to introduce identity verification through a regulated provider and will publish the provider and thresholds before it applies.</p>

              <h2 id="risks">Risk factors</h2>
              <ul>
                <li><strong>Total loss.</strong> CLXT may become worthless. Commit only what you can afford to lose entirely.</li>
                <li><strong>Development risk.</strong> The platform described here may never be completed, or may work differently.</li>
                <li><strong>Smart-contract risk.</strong> Contracts can contain defects that are not found before they matter. Earlier contracts were replaced with standard, verified code, and the token and presale contracts have been audited, but an audit does not remove this risk. The platform contracts have not been audited yet.</li>
                <li><strong>Wrong-contract risk.</strong> The retired original CLXT contract still exists on-chain and can still be transferred. Only <Addr a={CONTRACTS.clxt} kind="token" /> is CLXT.</li>
                <li><strong>Concentration and control.</strong> 60% of supply is locked in vesting, but the owner address holds about 36% unlocked, and locked tokens return to the owner address over time. The presale owner can change presale terms.</li>
                <li><strong>Regulatory risk.</strong> Laws may change or be applied in ways that restrict CLXT, the presale or the platform, including in Australia.</li>
                <li><strong>Liquidity risk.</strong> CLXT trades on a single exchange, in a new and thin market. You may be unable to sell at the price you want, or at all, and no listing is guaranteed to continue.</li>
                <li><strong>Adoption risk.</strong> Traders, inspectors and financiers may not use the platform.</li>
                <li><strong>Key and wallet risk.</strong> Lost keys and mistaken transfers cannot be reversed.</li>
              </ul>

              <h2 id="conclusion">Conclusion</h2>
              <p>Physical commodity trade does not need a new kind of money. It needs a shared, neutral record of which documents exist and who relied on them, and a way to commit payment that releases on proof rather than on paper arriving. Those are narrow, achievable goals, and public blockchains are now mature enough to meet them without asking an industry to join a consortium first.</p>
              <p>CrossLedger has moved from paper to execution: the client portal is live, the deal workflow is built and the audit of the token and presale contracts is complete. This paper tries to be precise about what is deployed and what is still a plan. The test of the project is simple and public: when real cargoes settle through CrossLedger&apos;s contracts, the design is working.</p>

              <hr />
              <h2 id="notes">Notes and references</h2>
              <ol className="footnotes">
                <li id="fn-1">International Chamber of Commerce, <em>Uniform Customs and Practice for Documentary Credits</em>, ICC Publication No. 600 (2007). <a href="#ref-1">↩</a></li>
                <li id="fn-2">Asian Development Bank, <em>2023 Trade Finance Gaps, Growth, and Jobs Survey</em> (September 2023). <a href="#ref-2">↩</a></li>
                <li id="fn-3">ICC Digital Standards Initiative, estimate of documents per cross-border transaction. <a href="#ref-3">↩</a></li>
                <li id="fn-4">Public reporting on the 2014 Qingdao port metals financing fraud and the 2020 insolvency of Hin Leong Trading (Pte) Ltd. <a href="#ref-4">↩</a></li>
                <li id="fn-5">we.trade ceased operations in 2022; TradeLens was discontinued in early 2023; Marco Polo entered insolvency and Contour ceased operations in 2023. <a href="#ref-5">↩</a></li>
                <li id="fn-6">UNCITRAL Model Law on Electronic Transferable Records (2017); Electronic Trade Documents Act 2023 (UK); Electronic Transactions Act 2010 (Singapore), as amended in 2021. <a href="#ref-6">↩</a></li>
              </ol>
              <p className="small muted">This whitepaper is general information about the CrossLedger project. It is not financial, legal or tax advice, not a prospectus or product disclosure statement, and not an offer of securities or financial products in any jurisdiction. © {new Date().getFullYear()} {SITE.entity}. Questions: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
            </div>
          </article>

          <aside className="doc-toc" aria-label="On this page">
            <h2>On this page</h2>
            <Toc active={active} />
          </aside>
        </div>
      </div>
    </Layout>
  );
}
