// Token facts: who holds CLXT, what is locked, and what the contracts can and
// cannot do. Figures come from lib/site.js (HOLDINGS, LOCKS) so the whitepaper
// and this page cannot drift apart. Update both when holdings change.
import Link from "next/link";
import Layout from "../components/Layout";
import Seo from "../components/Seo";
import AddTokenButton from "../components/AddTokenButton";
import { trackEvent } from "../lib/analytics";
import { CONTRACTS, HOLDINGS, HOLDINGS_DATE, LOCKS, SITE, lockUrl, lockNftUrl, shortAddr } from "../lib/site";

const TOTAL = 1_000_000_000;
const fmt = (n) => n.toLocaleString("en-US");
const pct = (n) => `${((n / TOTAL) * 100).toFixed(1)}%`;
const Addr = ({ a, kind = "address" }) => (
  <a href={`https://etherscan.io/${kind}/${a}`} target="_blank" rel="noopener"><code>{shortAddr(a)}</code></a>
);
const V2 = CONTRACTS.presaleV2 || CONTRACTS.presaleCurrent;

export default function TokenFacts() {
  const locked = LOCKS.reduce((s, l) => s + l.amount, 0);
  return (
    <Layout>
      <Seo
        title="CLXT Token Facts | Holders, Vesting Locks and Contract Controls"
        description="Every CLXT holder labelled, the public vesting locks that hold 60% of supply, the token contract address, and what the contracts can and cannot do."
        path="/token"
        type="article"
      />

      <section className="hero" style={{ paddingBottom: 48 }}>
        <div className="container" style={{ maxWidth: 900 }}>
          <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">crossledger.trade</Link><span>/</span><span aria-current="page">Token facts</span></nav>
          <img className="coin" src="/clxt-logo-cmc.png" width="88" height="88" alt="CLXT token logo" style={{ marginTop: 24 }} />
          <h1 className="display" style={{ marginTop: 18 }}>CLXT token facts.</h1>
          <p className="lede" style={{ marginTop: 20 }}>Who holds CLXT, what is locked and until when, and what the contracts allow. Every figure links to the chain so you can check it yourself. Holdings were read from Ethereum mainnet on {HOLDINGS_DATE}.</p>
          <div className="stats" style={{ marginTop: 32 }}>
            <div className="stat"><div className="v">{pct(locked)}</div><div className="l">of supply locked in vesting</div></div>
            <div className="stat"><div className="v" style={{ fontSize: "clamp(22px, 2.6vw, 30px)" }}>No owner</div><div className="l">on the token contract</div></div>
            <div className="stat"><div className="v">1B</div><div className="l">CLXT, fixed supply</div></div>
            <div className="stat"><div className="v" style={{ fontSize: "clamp(22px, 2.6vw, 30px)" }}>MintMe</div><div className="l">exchange listing, trading since 14 Dec 2026</div></div>
          </div>
        </div>
      </section>

      <section id="migration" className="section" style={{ paddingTop: 24, paddingBottom: 24 }}>
        <div id="wallet-warning" />
        <div className="container" style={{ maxWidth: 900 }}>
          <div className="callout">
            <span className="badge-outline">Contract address</span>
            <h2>The CLXT token contract</h2>
            <p>CLXT is <Addr a={CONTRACTS.clxt} kind="token" /> on Ethereum: <code>{CONTRACTS.clxt}</code>. Use only this address.</p>
            <AddTokenButton />
            <ul>
              <li><strong>What it is.</strong> The standard OpenZeppelin ERC-20, unmodified. All 1,000,000,000 CLXT were created once, at deployment on 13 October 2026. It has no owner and no admin functions: nobody, including GDN, can create more tokens, pause transfers, block an address or charge a fee. Its source code is verified on Etherscan as an exact match.</li>
              <li><strong>The earlier contract.</strong> CLXT was first issued at <Addr a={CONTRACTS.clxtRetired} kind="token" />, which is retired. The vesting locks and the presale moved to the current contract with the same amounts and dates. No other balances were carried over: wallets outside the owner address that held the earlier token received no new CLXT, and the equivalent amount is part of the owner address&apos;s unlocked balance. Do not buy the earlier token or accept it as CLXT. Questions: <a href={`mailto:${SITE.email}?subject=CLXT%20token%20address`}>{SITE.email}</a>.</li>
            </ul>
            <p>Check the address before you add or buy CLXT: <a href={`https://etherscan.io/address/${CONTRACTS.clxt}#code`} target="_blank" rel="noopener">token source code on Etherscan</a>.</p>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 24 }}>
        <div className="container" style={{ maxWidth: 900 }}>
          <h2 className="h-section">Who holds CLXT</h2>
          <div className="table-wrap" style={{ marginTop: 20 }}>
            <table className="data">
              <thead><tr><th>Holder</th><th className="num">CLXT</th><th className="num">Share</th></tr></thead>
              <tbody>
                {HOLDINGS.map((h) => {
                  const href = h.address ? `https://etherscan.io/address/${h.address}` : h.href || `https://etherscan.io/token/${CONTRACTS.clxt}#balances`;
                  return (
                    <tr key={h.label}>
                      <td><a href={href} target="_blank" rel="noopener">{h.label} ↗</a>{h.address && <><br /><code className="small">{shortAddr(h.address)}</code></>}</td>
                      <td className="num">{fmt(h.amount)}</td>
                      <td className="num">{pct(h.amount)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="small" style={{ marginTop: 12 }}>The owner address&apos;s unlocked balance holds the treasury, compliance and operations allocations and the 125,001,000 CLXT strategic allocation, which sat in a separate wallet on the original token and was not carried over. The MintMe exchange wallet is MintMe&apos;s own address; on {HOLDINGS_DATE} the CLXT in it was GDN&apos;s deposit for its sell orders on MintMe. Live balances are always on <a href={`https://etherscan.io/token/${CONTRACTS.clxt}#balances`} target="_blank" rel="noopener">Etherscan</a>.</p>
        </div>
      </section>

      <section id="market" className="section">
        <div className="container" style={{ maxWidth: 900 }}>
          <h2 className="h-section">Where CLXT trades</h2>
          <p className="lede" style={{ marginTop: 12 }}>CLXT has three markets on <a href={SITE.mintme} target="_blank" rel="noopener">MintMe ↗</a>. CLXT/USDT and CLXT/ETH opened on 14 December 2026, and CLXT/MINTME on 17 December. GDN&apos;s own sell orders are on the USDT and ETH markets.</p>
          <ul style={{ marginTop: 20, display: "grid", gap: 12 }}>
            <li><strong>Independent exchange.</strong> MintMe is not part of GDN. It is a centralised exchange that holds its users&apos; deposits. Its DEX option takes payment straight from your own wallet instead.</li>
            <li><strong>GDN is a seller.</strong> GDN may sell CLXT from the owner address on MintMe to fund the platform. It does not provide market making and does not commit to buy CLXT back or support its price.</li>
            <li><strong>Thin market.</strong> This is a new market on a single exchange. You may be unable to sell at the price you want, or at all.</li>
            <li><strong>Coming soon: CoinGabbar.</strong> <a href={SITE.coingabbar} target="_blank" rel="noopener">CoinGabbar ↗</a>, a crypto news and listings site, has CLXT&apos;s details for a listing. It is an information site, so CLXT itself is bought on MintMe.</li>
            <li><strong>No official pool.</strong> GDN has not created a decentralised exchange pool for the current token. Anyone can create one, so check the contract address, <code>{CONTRACTS.clxt}</code>, before you trade anywhere.</li>
          </ul>
        </div>
      </section>

      <section id="buy" className="section" style={{ paddingTop: 0 }}>
        <div className="container" style={{ maxWidth: 900 }}>
          <h2 className="h-section">How to buy CLXT</h2>
          <p className="lede" style={{ marginTop: 12 }}>CLXT is bought on MintMe, and there are two ways: through a MintMe account with USDT or ETH, or <a href="#buy-wallet">straight from your own wallet</a> with ETH. People in the United States can use only the wallet route. It is a new, thin market and GDN is a seller there, so read <a href="#market">where CLXT trades</a> before you buy.</p>
          <p style={{ marginTop: 12 }}>Purchases of at least 1,000 CLXT made now, and until 10 February 2027, can qualify for the <Link href="/holder-bonus">CLXT Holder Bonus</Link>. It is not open to residents of the United States and some other countries.</p>
          <h3 style={{ marginTop: 28 }}>Through a MintMe account</h3>
          <div className="steps">
            <div className="step"><div className="n">01</div><h4>Open a MintMe account</h4><p>Sign up at <a href={SITE.mintme} target="_blank" rel="noopener">mintme.com ↗</a>. MintMe is an independent exchange and its own terms apply. MintMe does not allow people in the United States to hold or trade in MintMe accounts. If that is you, use <a href="#buy-wallet">the wallet route</a>.</p></div>
            <div className="step"><div className="n">02</div><h4>Deposit USDT or ETH</h4><p>In your MintMe wallet, choose deposit and send USDT or ETH to the address MintMe shows you. Check the network it names before you send.</p></div>
            <div className="step"><div className="n">03</div><h4>Open the CLXT market</h4><p>Use the links below. On MintMe, check that the token page shows the contract <code>{shortAddr(CONTRACTS.clxt)}</code> before you trade.</p></div>
            <div className="step"><div className="n">04</div><h4>Place a buy order</h4><p>Enter the amount of CLXT and your price, check the total, then confirm. An order fills only against a sell order at your price or lower.</p></div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
            <a className="btn btn-primary" href={SITE.mintmeUsdt} target="_blank" rel="noopener" onClick={() => trackEvent("mintme_click", { market: "CLXT_USDT" })}>CLXT/USDT market on MintMe ↗</a>
            <a className="btn btn-outline" href={SITE.mintmeEth} target="_blank" rel="noopener" onClick={() => trackEvent("mintme_click", { market: "CLXT_ETH" })}>CLXT/ETH market on MintMe ↗</a>
          </div>
          <h3 id="buy-wallet" style={{ marginTop: 40 }}>From your own wallet, including buyers in the United States</h3>
          <p style={{ marginTop: 12 }}>MintMe&apos;s <a href="https://www.mintme.com/terms-of-service" target="_blank" rel="noopener">terms ↗</a> (clause 7.4.1) let people in the United States trade through MintMe DEX directly from their own wallets.</p>
          <div className="steps">
            <div className="step"><div className="n">01</div><h4>Open CLXT on MintMe</h4><p>Go to the <a href={SITE.mintme} target="_blank" rel="noopener">CLXT page ↗</a> and choose the DEX tab. Check that the page shows the contract <code>{shortAddr(CONTRACTS.clxt)}</code>.</p></div>
            <div className="step"><div className="n">02</div><h4>Connect your wallet</h4><p>Connect a wallet such as MetaMask and approve MintMe&apos;s sign in request. Never type your recovery phrase into any website.</p></div>
            <div className="step"><div className="n">03</div><h4>Enter the amount</h4><p>Enter the ETH you want to spend and MintMe shows the CLXT you receive. Fees are included, so a small purchase costs more per CLXT. On 16 December 2026 the minimum was about 0.001 ETH.</p></div>
            <div className="step"><div className="n">04</div><h4>Confirm the payment</h4><p>Check the amounts, then confirm in your wallet without delay. If a payment expires, MintMe retries it when it arrives within 24 hours. After that it appears in the CEX tab, the account side of MintMe that is closed to people in the United States.</p></div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
            <a className="btn btn-primary" href={SITE.mintme} target="_blank" rel="noopener" onClick={() => trackEvent("mintme_click", { market: "CLXT_DEX" })}>Buy from your own wallet on MintMe ↗</a>
          </div>
          <p className="small" style={{ marginTop: 16 }}>CLXT is high risk, including total loss of the amount paid. GDN does not hold your funds on MintMe and cannot reverse trades there; questions about a MintMe account go to MintMe support. GDN will never ask you to send funds to a person or a private wallet to buy CLXT.</p>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container" style={{ maxWidth: 900 }}>
          <h2 className="h-section">Vesting locks</h2>
          <p className="lede" style={{ marginTop: 12 }}>{fmt(locked)} CLXT sit in three Sablier vesting streams. None of them can be cancelled, by GDN or anyone else, and the stream positions cannot be transferred. Tokens return to the owner address only on the schedule below.</p>
          <div className="grid grid-3" style={{ marginTop: 20 }}>
            {LOCKS.map((l) => (
              <div key={l.id} className="card">
                <span className="tag ok">Locked · non-cancelable</span>
                <h3 className="h-card">{l.name}</h3>
                <div style={{ marginTop: 6 }}><div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1 }}>{fmt(l.amount)}</div><div className="small" style={{ marginTop: 6, color: "var(--text-muted)" }}>CLXT · {pct(l.amount)} of supply</div></div>
                <p style={{ marginTop: 14 }}>{l.schedule}.</p>
                <div className="card-meta"><a href={lockUrl(l.id)} target="_blank" rel="noopener">Sablier #{l.id} ↗</a> · <a href={lockNftUrl(l.id)} target="_blank" rel="noopener">Etherscan ↗</a></div>
              </div>
            ))}
          </div>
          <p className="small" style={{ marginTop: 12 }}>Sablier Lockup contract: <Addr a={CONTRACTS.sablierLockup} />. These locks were created on 13 October 2026 with the same amounts and release dates as the original locks #{LOCKS.map((l) => l.replaces).join(", #")}, which remain on the retired token and stay locked.</p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 900 }}>
          <h2 className="h-section">What the contracts can and cannot do</h2>
          <div className="grid grid-2" style={{ marginTop: 20 }}>
            <div className="card"><span className="tag ok">No owner</span><h3 className="h-card">Token ownership</h3><p>The CLXT contract has no owner and no admin functions, so there is nothing to renounce and no account, including GDN&apos;s, can change it.</p><div className="card-meta"><a href={`https://etherscan.io/address/${CONTRACTS.clxt}#code`} target="_blank" rel="noopener">Token source ↗</a></div></div>
            <div className="card"><span className="tag ok">Cannot be paused</span><h3 className="h-card">Transfers</h3><p>The contract has no pause, trading switch, blocklist or transfer fee. Transfers work the same way for every holder.</p><div className="card-meta"><a href={`https://etherscan.io/address/${CONTRACTS.clxt}#code`} target="_blank" rel="noopener">Token source ↗</a></div></div>
            <div className="card"><span className="tag ok">Fixed</span><h3 className="h-card">Supply</h3><p>All 1,000,000,000 CLXT were created once, at deployment. There is no mint function and no staking, so the reported supply is the actual supply.</p><div className="card-meta"><a href={`https://etherscan.io/address/${CONTRACTS.clxt}#code`} target="_blank" rel="noopener">Token source ↗</a></div></div>
            <div className="card"><span className="tag">Owner controlled</span><h3 className="h-card">Presale V2</h3><p>The presale used a single rate and closed on 13 December 2026. Its owner can change the rate, minimum purchase and treasury, reopen the sale and withdraw unsold tokens. It was funded with 20,000,000 CLXT. The four published stages allocate 17,000,000 CLXT; the remaining 3,000,000 CLXT has no allocation in that stage plan.</p><div className="card-meta"><a href={`https://etherscan.io/address/${V2}#code`} target="_blank" rel="noopener">V2 source ↗</a></div></div>
          </div>

          <h3 className="h-card" style={{ marginTop: 40 }}>Retired contracts</h3>
          <div className="table-wrap" style={{ marginTop: 12 }}>
            <table className="data">
              <thead><tr><th>Contract</th><th>Status</th></tr></thead>
              <tbody>
                <tr><td>Original CLXT token <Addr a={CONTRACTS.clxtRetired} kind="token" /></td><td>Retired on 13 October 2026 and replaced by the current token. Do not buy it or accept it as CLXT.</td></tr>
                <tr><td>Presale V2 on the original token <Addr a={CONTRACTS.presaleV2Retired} /></td><td>Retired on 13 October 2026. Do not use.</td></tr>
                <tr><td>Presale V1 <Addr a={CONTRACTS.presaleV1} /></td><td>Retired on 6 October 2026. Do not use.</td></tr>
                <tr><td>Earlier presale <Addr a={CONTRACTS.presaleLegacy} /></td><td>Retired on 6 October 2026. Do not use.</td></tr>
                <tr><td>Uniswap V4 CLXT/USDT position</td><td>A pool of the earlier token, withdrawn on 6 October 2026. GDN has not created a pool for the current token. See <a href="#market">Where CLXT trades</a>.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="small" style={{ marginTop: 16 }}>Audit: Hashlock has completed its audit of the CLXT token and presale contracts, and has confirmed to GDN that it found no issues and that no further work is needed. The report link and Etherscan&apos;s audit marking are to follow. See <Link href="/#security">security status</Link>, <a href="#market">where CLXT trades</a> and the <Link href="/whitepaper#risks">risk factors</Link>.</p>
        </div>
      </section>
    </Layout>
  );
}
