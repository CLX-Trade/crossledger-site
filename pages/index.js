import Link from "next/link";
import { useState, useEffect, useMemo, useRef } from "react";
import { useAppKit, useAppKitAccount, useAppKitNetwork } from "@reown/appkit/react";
import { mainnet } from "@reown/appkit/networks";
import { useConnection, useReadContracts, useReadContract, useWriteContract, useWaitForTransactionReceipt, usePublicClient } from "wagmi";
import { parseUnits, formatUnits, parseAbi, parseEventLogs } from "viem";
import Layout from "../components/Layout";
import Seo from "../components/Seo";
import HeroArt from "../components/HeroArt";
import AddTokenButton from "../components/AddTokenButton";
import { CONTRACTS, SITE, RESTRICTED_JURISDICTIONS, shortAddr } from "../lib/site";
import { trackEvent, trackOnce } from "../lib/analytics";

/* ==========================================================
   PRESALE CONFIGURATION
   The checkout is enabled only when NEXT_PUBLIC_PRESALE_V2_ADDRESS is set,
   i.e. after CLXPresaleV2 is deployed, funded and has passed a live test
   purchase. V1 (0xABCA…8B35) reverts on every purchase because it declares
   USDT's transferFrom as returning bool; it is used for reads only.
   ========================================================= */
const IS_V2 = Boolean(CONTRACTS.presaleV2);
const PRESALE_ADDRESS = CONTRACTS.presale;
const CHECKOUT_UNAVAILABLE = !IS_V2;
const FORMSPREE_ENDPOINT = "https://formspree.io/f/mlgpnvbk";
const NETWORK_NOT_SWITCHED = "The network was not switched. Switch your wallet to Ethereum and try again.";
const PRESALE_CLOSES_AT = Date.parse("2026-12-13T12:00:00Z");

// These must go through viem's parseAbi(). Human-readable strings passed straight
// to wagmi make viem evaluate `'name' in "function ..."`, which throws and
// silently fails every read and write.
const PRESALE_READ_ABI = parseAbi([
  "function clxtPerUsdt() view returns (uint256)",
  "function presaleActive() view returns (bool)",
  "function minPurchase() view returns (uint256)",
  "function clxtAvailable() view returns (uint256)",
]);
const PRESALE_V2_ABI = parseAbi([
  "function buyWithUSDT(uint256 usdtAmount, uint256 minClxtOut)",
]);
const PRESALE_EVENTS_ABI = parseAbi([
  "event TokensPurchased(address indexed buyer, uint256 usdtSpent, uint256 clxtReceived)",
]);
const ERC20_ABI = parseAbi([
  "function balanceOf(address account) external view returns (uint256)",
  "function allowance(address owner, address spender) external view returns (uint256)",
  "function approve(address spender, uint256 amount) external returns (bool)",
]);

const ALLOCATION = [
  { title: "Ecosystem and trade incentives", pct: 35, color: "#3355ff", desc: "Rebates for early trades, corridor onboarding and verifier incentives. Locked until April 2027, then vests to October 2029." },
  { title: "Treasury and compliance", pct: 20, color: "#7b5cff", desc: "Licensing, audits, legal work and operating reserve." },
  { title: "Founders and team", pct: 15, color: "#14b8a6", desc: "Locked until October 2027, then vests to October 2029." },
  { title: "Strategic investors", pct: 15, color: "#f59e0b", desc: "Seed partners and the staged public presale." },
  { title: "Exchange and liquidity", pct: 10, color: "#ec4899", desc: "Liquidity at listing. Timelocked until October 2027." },
  { title: "Operations and partnerships", pct: 5, color: "#64748b", desc: "Integrations and commercial partnerships." },
];

const STAGES = [
  { name: "Stage 1", price: "US$0.10", rate: 10, cap: "5,000,000" },
  { name: "Stage 2", price: "US$0.20", rate: 5, cap: "5,000,000" },
  { name: "Stage 3", price: "US$0.25", rate: 4, cap: "4,000,000" },
  { name: "Stage 4", price: "US$0.50", rate: 2, cap: "3,000,000" },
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
  /* ====== APPKIT + WAGMI ====== */
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  // The wallet's network comes from the wallet connection, not useChainId():
  // wagmi's chain state ignores networks this site does not configure, so with
  // the wallet on Base useChainId() still reports mainnet.
  const { chainId, connector } = useConnection();
  const { switchNetwork } = useAppKitNetwork();
  const publicClient = usePublicClient({ chainId: mainnet.id });
  // Only a network the wallet reports counts as wrong. isConnected comes from
  // AppKit and chainId from wagmi, so until wagmi has the connection an unknown
  // network is treated as Ethereum, as before, rather than flash "wrong network".
  const chainOk = chainId === undefined || chainId === mainnet.id;

  /* ====== CONTRACT READS ======
     No fallbacks: if the rate or status read fails, the widget shows "—" and
     stays disabled rather than quoting an assumed price. */
  const { data: presaleReads, isPending: presaleReadPending } = useReadContracts({
    contracts: [
      { address: PRESALE_ADDRESS, abi: PRESALE_READ_ABI, functionName: "clxtPerUsdt", chainId: mainnet.id },
      { address: PRESALE_ADDRESS, abi: PRESALE_READ_ABI, functionName: "presaleActive", chainId: mainnet.id },
      { address: PRESALE_ADDRESS, abi: PRESALE_READ_ABI, functionName: "minPurchase", chainId: mainnet.id },
      { address: PRESALE_ADDRESS, abi: PRESALE_READ_ABI, functionName: "clxtAvailable", chainId: mainnet.id },
    ],
    query: { refetchInterval: 30_000 },
  });
  const rate = presaleReads?.[0]?.status === "success" && presaleReads[0].result > 0n ? presaleReads[0].result : null;
  const presaleActive = presaleReads?.[1]?.status === "success" && presaleReads[1].result === true;
  // Minimum and remaining inventory come from the contract, not constants, so
  // the checkout always enforces what the chain enforces.
  const minPurchaseWei = presaleReads?.[2]?.status === "success" ? presaleReads[2].result : null;
  const availableClxtWei = presaleReads?.[3]?.status === "success" ? presaleReads[3].result : null;
  const contractReadsOk = rate !== null && minPurchaseWei !== null && availableClxtWei !== null;
  // The site stops offering the presale at the announced close, even if the owner
  // transaction that closes the contract confirms a little later.
  const [pastClose, setPastClose] = useState(false);
  const saleOpen = IS_V2 && presaleActive && contractReadsOk && !pastClose;
  const presaleStatusKnown = presaleReads?.[1]?.status === "success";
  const saleStatusText = pastClose ? "Presale closed"
    : presaleReadPending ? "Checking presale status…"
    : !presaleStatusKnown || (presaleActive && !contractReadsOk) ? "Presale status unavailable"
    : "Presale paused";

  const { data: usdtBalance, refetch: refetchBalance } = useReadContract({
    address: CONTRACTS.usdt, abi: ERC20_ABI, functionName: "balanceOf", chainId: mainnet.id,
    args: address ? [address] : undefined,
    query: { enabled: !!address && chainOk },
  });
  const { data: usdtAllowance, refetch: refetchAllowance } = useReadContract({
    address: CONTRACTS.usdt, abi: ERC20_ABI, functionName: "allowance", chainId: mainnet.id,
    args: address ? [address, PRESALE_ADDRESS] : undefined,
    query: { enabled: !!address && chainOk },
  });

  /* ====== CONTRACT WRITES ======
     All writes and receipt tracking are pinned to mainnet. A mined receipt is
     not proof of success: viem returns reverted receipts without throwing, so
     every receipt's status is checked before reporting anything. */
  const { writeContractAsync: writeApprove, data: approveTxHash, isPending: approving } = useWriteContract();
  const { data: approveReceipt, isLoading: approveConfirming, isError: approveWaitFailed } = useWaitForTransactionReceipt({ hash: approveTxHash, chainId: mainnet.id });
  const { writeContractAsync: writeBuy, data: buyTxHash, isPending: buying } = useWriteContract();
  // The wallet that sent the purchase. The connected account can change while
  // a transaction confirms, so the receipt is matched against this, not the
  // wallet connected at confirmation time.
  const buyerRef = useRef(null);
  const { data: buyReceipt, isLoading: buyConfirming, isError: buyWaitFailed } = useWaitForTransactionReceipt({ hash: buyTxHash, chainId: mainnet.id });
  const [resetting, setResetting] = useState(false);
  // Set once a purchase is confirmed on-chain, to offer adding CLXT to the wallet.
  const [purchased, setPurchased] = useState(false);

  /* ====== UI STATE ====== */
  const [usdtAmount, setUsdtAmount] = useState("");
  const [tosChecked, setTosChecked] = useState(false);
  // Status is plain text plus an optional transaction link. Never HTML: wallet
  // and RPC error strings are rendered as text, not markup.
  const [statusMsg, setStatusMsg] = useState(null);
  const [contactStatus, setContactStatus] = useState(null);
  const [contactSending, setContactSending] = useState(false);
  const setMsg = (kind, text, txHash) => setStatusMsg(text ? { kind, text, txHash } : null);
  // A "not switched" notice is stale once the wallet is on Ethereum, however it got there.
  useEffect(() => {
    if (chainOk) setStatusMsg((m) => (m?.text === NETWORK_NOT_SWITCHED ? null : m));
  }, [chainOk]);

  /* ====== JURISDICTION SCREEN ======
     middleware.js stamps the visitor's IP country into a readable cookie on
     every homepage load. That cookie can be missing even though the visitor
     loaded the page: a returning visitor whose one-hour cookie has expired
     revalidates the cached page, the host answers 304 with no Set-Cookie, and
     the widget used to stay on "Region not confirmed". So when the cookie is
     missing, the widget asks /api/geo, which middleware.js answers from the
     same IP country header and which also re-sets the cookie.
     Fail CLOSED: until a country is known, or if the lookup fails or times
     out, the purchase interface stays disabled, as it does for a restricted
     country. */
  const [geoCountry, setGeoCountry] = useState(null);
  useEffect(() => {
    const m = document.cookie.match(/(?:^|;\s*)clxt_geo=([A-Za-z]{2})/);
    if (m) { setGeoCountry(m[1].toUpperCase()); return; }
    let done = false;
    const ctrl = new AbortController();
    const finish = (code) => { if (!done) { done = true; setGeoCountry(code); } };
    const timer = setTimeout(() => { ctrl.abort(); finish("UNKNOWN"); }, 8000);
    fetch("/api/geo", { cache: "no-store", credentials: "same-origin", signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => finish(typeof d?.country === "string" && /^[A-Za-z]{2}$/.test(d.country) ? d.country.toUpperCase() : "UNKNOWN"))
      .catch(() => finish("UNKNOWN"))
      .finally(() => clearTimeout(timer));
    // Unmounting mid-lookup: stop the request and drop its answer.
    return () => { done = true; clearTimeout(timer); ctrl.abort(); };
  }, []);
  // "XX" is what the middleware writes when the host supplies no country: unknown, so blocked.
  const geoUnknown = geoCountry === null || geoCountry === "UNKNOWN" || geoCountry === "XX";
  const geoBlocked = geoUnknown || RESTRICTED_JURISDICTIONS.includes(geoCountry);

  /* ====== RECEIPT HANDLING ====== */
  useEffect(() => {
    if (!approveReceipt) return;
    if (approveReceipt.status === "success") {
      setMsg("info", "USDT approved. You can now buy CLXT.", approveReceipt.transactionHash);
    } else {
      setMsg("error", "The approval transaction failed on-chain. No allowance was set.", approveReceipt.transactionHash);
      trackEvent("presale_tx_failed", { step: "approve", reason: "reverted" });
    }
    refetchAllowance(); refetchBalance();
  }, [approveReceipt]); // eslint-disable-line

  useEffect(() => {
    if (!approveWaitFailed) return;
    setMsg("error", "Could not confirm the approval. Check your wallet's activity before trying again.", approveTxHash);
    trackEvent("presale_tx_failed", { step: "approve", reason: "unconfirmed" });
  }, [approveWaitFailed]); // eslint-disable-line

  useEffect(() => {
    if (!buyReceipt) return;
    // Report only what the chain says: the TokensPurchased event emitted by
    // the presale contract for this buyer. A cancelled or replaced transaction
    // has no such event and is not reported as a purchase.
    let purchase = null;
    let unmatched = false;
    if (buyReceipt.status === "success") {
      try {
        // The wallet captured when Buy was clicked; tx.from only if that is missing.
        const sender = [buyerRef.current || buyReceipt.from].filter(Boolean).map((a) => a.toLowerCase());
        const events = parseEventLogs({ abi: PRESALE_EVENTS_ABI, logs: buyReceipt.logs, eventName: "TokensPurchased" })
          .filter((ev) => ev.address.toLowerCase() === PRESALE_ADDRESS.toLowerCase());
        // Only a purchase credited to the wallet that sent it counts. A bundled
        // smart-wallet transaction can carry other people's purchases too.
        purchase = events.find((ev) => sender.includes(ev.args.buyer.toLowerCase())) || null;
        if (!purchase && events.length) unmatched = true;
      } catch { /* no matching event */ }
    }
    if (purchase) {
      const n = Number(formatUnits(purchase.args.clxtReceived, 18)).toLocaleString("en-US", { maximumFractionDigits: 2 });
      const to = purchase.args.buyer.toLowerCase() === (address || "").toLowerCase() ? "your wallet" : shortAddr(purchase.args.buyer);
      setMsg("info", `Purchase confirmed: ${n} CLXT sent to ${to}.`, buyReceipt.transactionHash);
      setPurchased(true);
      setUsdtAmount("");
      // USDT spent, reported as USD so GA4 and Google Ads can total it.
      trackEvent("presale_purchase", { value: Number(formatUnits(purchase.args.usdtSpent, 6)), currency: "USD" });
    } else if (unmatched) {
      setMsg("error", "The transaction confirmed, but the purchase it records is not credited to the wallet that sent it. Check the transaction before trying again.", buyReceipt.transactionHash);
      trackEvent("presale_tx_failed", { step: "buy", reason: "error" });
    } else if (buyReceipt.status === "reverted") {
      setMsg("error", "The purchase failed on-chain, so no CLXT was delivered and no USDT was taken. Only the network fee was spent.", buyReceipt.transactionHash);
      trackEvent("presale_tx_failed", { step: "buy", reason: "reverted" });
    } else {
      setMsg("error", "The transaction confirmed, but the presale contract did not record a purchase in it. Check the transaction before trying again.", buyReceipt.transactionHash);
      trackEvent("presale_tx_failed", { step: "buy", reason: "error" });
    }
    buyerRef.current = null;
    refetchBalance(); refetchAllowance();
  }, [buyReceipt]); // eslint-disable-line

  useEffect(() => {
    if (!buyWaitFailed) return;
    setMsg("error", "Could not confirm the purchase transaction. Check your wallet's activity before trying again.", buyTxHash);
    trackEvent("presale_tx_failed", { step: "buy", reason: "unconfirmed" });
  }, [buyWaitFailed]); // eslint-disable-line

  /* ====== DERIVED ====== */
  const displayPrice = rate ? "US$" + (1 / Number(rate)).toFixed(2) : "—";
  // Strict decimal with at most 6 places (USDT precision). Rejects "2e2",
  // negatives and anything parseUnits would choke on.
  const amountWei = useMemo(() => {
    const t = usdtAmount.trim();
    if (!/^\d{1,12}(\.\d{1,6})?$/.test(t)) return 0n;
    try { return parseUnits(t, 6); } catch { return 0n; }
  }, [usdtAmount]);
  const amountValid = minPurchaseWei !== null && amountWei > 0n && amountWei >= minPurchaseWei;
  // Exact CLXT the buyer expects at the rate shown, passed as the V2 slippage
  // guard: a rate change before mining makes the purchase revert instead of
  // filling at a worse rate.
  const expectedClxtWei = rate && amountValid ? amountWei * rate * 10n ** 12n : 0n;
  const estimatedClxt = rate && amountWei > 0n
    ? Number(formatUnits(amountWei * rate * 10n ** 12n, 18)).toLocaleString("en-US", { maximumFractionDigits: 0 }) + " CLXT"
    : "—";
  const hasInventory = availableClxtWei !== null && expectedClxtWei > 0n && expectedClxtWei <= availableClxtWei;
  // True when not even a minimum-sized purchase can be filled.
  const soldOut = rate !== null && minPurchaseWei !== null && availableClxtWei !== null && minPurchaseWei * rate * 10n ** 12n > availableClxtWei;
  const hasBalance = amountValid && usdtBalance !== undefined && usdtBalance >= amountWei;
  const hasAllowance = amountValid && usdtAllowance !== undefined && usdtAllowance >= amountWei;
  const pending = approving || approveConfirming || buying || buyConfirming || resetting;

  // Minimums are shown to full USDT precision so a buyer never sees a rounded-down figure.
  const fmtUsdtExact = (n) => (n === undefined || n === null ? "—" :
    Number(formatUnits(n, 6)).toLocaleString("en-US", { maximumFractionDigits: 6 }) + " USDT");
  const fmtUsdt = (n) => (n === undefined || n === null ? "—" :
    Number(formatUnits(n, 6)).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " USDT");

  /* ====== FUNNEL TRACKING ======
     Steps in order: presale_view, presale_connect_click, presale_wallet_connected,
     presale_amount_entered, presale_terms_accepted, presale_approve_click,
     presale_usdt_approved, presale_buy_click, presale_purchase. Clicks and
     transaction results are sent from the handlers; the states below are sent
     once per page load. See lib/analytics.js. */
  const presaleRef = useRef(null);
  useEffect(() => {
    const el = presaleRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { trackOnce("presale_view"); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => { if (isConnected) trackOnce("presale_wallet_connected"); }, [isConnected]);
  useEffect(() => { if (amountValid) trackOnce("presale_amount_entered"); }, [amountValid]);
  useEffect(() => { if (tosChecked) trackOnce("presale_terms_accepted"); }, [tosChecked]);
  useEffect(() => { if (hasAllowance) trackOnce("presale_usdt_approved"); }, [hasAllowance]);

  // Everything that stops a visitor from buying, each sent once per page load
  // as presale_blocked with its reason. The conditions mirror the button state
  // below and the status text above.
  const blockedReasons = Object.entries({
    checkout_off: CHECKOUT_UNAVAILABLE,
    region_unknown: geoCountry !== null && geoUnknown,
    region_restricted: geoCountry !== null && !geoUnknown && geoBlocked,
    sale_unavailable: !presaleReadPending && (!presaleStatusKnown || (presaleActive && !contractReadsOk)),
    sale_paused: !presaleReadPending && presaleStatusKnown && !presaleActive,
    sold_out: soldOut,
    wrong_network: isConnected && !chainOk,
    not_enough_usdt: isConnected && chainOk && usdtBalance !== undefined && minPurchaseWei !== null && usdtBalance < minPurchaseWei,
  }).filter(([, on]) => on).map(([reason]) => reason).join(",");
  useEffect(() => {
    blockedReasons.split(",").filter(Boolean).forEach((reason) => trackOnce("presale_blocked", { reason }));
  }, [blockedReasons]);

  /* ====== ACTIONS ====== */
  // Through AppKit, not wagmi's switchChain: AppKit opens its own "Switch
  // Network" sheet for unsupported networks, and a switch it did not make
  // can leave that sheet stuck open. AppKit swallows wallet errors here, so
  // the outcome is read back from the wallet.
  async function switchToMainnet() {
    try {
      await switchNetwork(mainnet);
      if (connector && (await connector.getChainId()) !== mainnet.id) {
        setMsg("error", NETWORK_NOT_SWITCHED);
      }
    } catch (e) { setMsg("error", "Could not switch network: " + (e.shortMessage || e.message)); }
  }

  const friendly = (e, fallback) => {
    const m = e?.shortMessage || e?.message || fallback;
    return e?.code === 4001 || e?.code === "ACTION_REJECTED" || /rejected|denied/i.test(m) ? null : m;
  };

  async function handleApproveUSDT() {
    if (Date.now() >= PRESALE_CLOSES_AT) { setPastClose(true); return; }
    if (!saleOpen || geoBlocked || !chainOk || !amountValid || !hasInventory || !hasBalance || pending) return;
    const amount = amountWei;
    trackEvent("presale_approve_click");
    try {
      // USDT rejects approve() from one non-zero allowance to another. Reset to
      // zero first, or the approval reverts for anyone with a leftover allowance.
      if ((usdtAllowance ?? 0n) > 0n) {
        setResetting(true);
        setMsg("info", "Your wallet has an existing USDT allowance. Confirm resetting it to zero first.");
        const resetHash = await writeApprove({ chainId: mainnet.id, address: CONTRACTS.usdt, abi: ERC20_ABI, functionName: "approve", args: [PRESALE_ADDRESS, 0n] });
        const r = await publicClient.waitForTransactionReceipt({ hash: resetHash });
        setResetting(false);
        if (r.status !== "success") { setMsg("error", "Resetting the allowance failed on-chain.", resetHash); return; }
      }
      setMsg("info", "Confirm the USDT approval in your wallet.");
      const hash = await writeApprove({ chainId: mainnet.id, address: CONTRACTS.usdt, abi: ERC20_ABI, functionName: "approve", args: [PRESALE_ADDRESS, amount] });
      setMsg("info", "Approval submitted. Waiting for confirmation.", hash);
    } catch (e) {
      setResetting(false);
      const m = friendly(e, "Unknown error");
      setMsg("error", m ? `Approval failed: ${m}` : "Approval cancelled.");
      trackEvent("presale_tx_failed", { step: "approve", reason: m ? "error" : "rejected" });
    }
  }

  async function handleBuy() {
    if (Date.now() >= PRESALE_CLOSES_AT) { setPastClose(true); return; }
    if (!saleOpen || geoBlocked || !chainOk || !amountValid || !hasInventory || !hasBalance || !hasAllowance || pending || expectedClxtWei === 0n) return;
    setMsg("info", "Confirm the purchase in your wallet.");
    trackEvent("presale_buy_click");
    buyerRef.current = address;
    try {
      const hash = await writeBuy({ chainId: mainnet.id, address: PRESALE_ADDRESS, abi: PRESALE_V2_ABI, functionName: "buyWithUSDT", args: [amountWei, expectedClxtWei] });
      setMsg("info", "Purchase submitted. Waiting for confirmation.", hash);
    } catch (e) {
      let m = friendly(e, "Unknown error");
      trackEvent("presale_tx_failed", { step: "buy", reason: m === null ? "rejected" : "error" });
      if (m === null) m = "Purchase cancelled.";
      else if (m.includes("Presale not active")) m = "The presale is paused.";
      else if (m.includes("Insufficient CLXT")) m = "The presale contract does not hold enough CLXT for this purchase.";
      else if (m.includes("Rate changed")) m = "The sale rate changed before your transaction. Refresh and try again.";
      else if (m.includes("Below minimum")) m = `The minimum purchase is ${fmtUsdtExact(minPurchaseWei)}.`;
      else if (m.includes("USDT transfer failed")) m = "USDT transfer failed. Check your USDT balance and approval.";
      else m = `Purchase failed: ${m}`;
      buyerRef.current = null;
      setMsg("error", m);
    }
  }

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

  /* ====== BUTTON STATE ======
     Recomputed on every render (no memo), so the handlers always see the
     current amount, rate and allowance. */
  let btn;
  if (pastClose) btn = { left: "Presale closed", leftDisabled: true, right: "Buy CLXT", rightDisabled: true };
  else if (CHECKOUT_UNAVAILABLE) btn = { left: "Approve USDT", leftDisabled: true, right: "Buy CLXT", rightDisabled: true };
  else if (geoBlocked) btn = { left: geoCountry === null ? "Checking region…" : geoUnknown ? "Region not confirmed" : "Not available in your region", leftDisabled: true, right: "Buy CLXT", rightDisabled: true };
  else if (!isConnected) btn = { left: "Connect wallet", leftAction: () => { trackEvent("presale_connect_click"); open(); }, right: "Buy CLXT", rightDisabled: true };
  else if (!chainOk) btn = { left: "Switch to Ethereum", leftAction: switchToMainnet, right: "Buy CLXT", rightDisabled: true };
  else if (!saleOpen) btn = { left: saleStatusText, leftDisabled: true, right: "Buy CLXT", rightDisabled: true };
  else if (!tosChecked || !amountValid || !hasInventory || !hasBalance) btn = { left: "Approve USDT", leftDisabled: true, right: "Buy CLXT", rightDisabled: true };
  else if (!hasAllowance) btn = {
    left: resetting ? "Resetting allowance…" : approving ? "Awaiting wallet…" : approveConfirming ? "Approving…" : "Approve USDT",
    leftAction: handleApproveUSDT, leftDisabled: pending, right: "Buy CLXT", rightDisabled: true,
  };
  else btn = {
    left: "✓ USDT approved", leftDisabled: true,
    right: buying ? "Awaiting wallet…" : buyConfirming ? "Buying…" : "Buy CLXT",
    rightAction: handleBuy, rightDisabled: pending,
  };

  const walletStatus = !isConnected ? ["Not connected", "muted"] : !chainOk ? [`${shortAddr(address)} · wrong network`, "warn"] : [shortAddr(address), "success"];

  // Quick amounts: the contract minimum first, then larger round figures.
  const quickAmounts = [50, 100, 200, 500, 1000, 2500]
    .filter((amt) => minPurchaseWei === null || BigInt(amt) * 10n ** 6n >= minPurchaseWei)
    .slice(0, 4);

  // Announced close of the presale: extended on 15 November 2026 from 15 to 22 November, then on 27 November 2026 to 13 December (@CrossLedgerCLX).
  // Computed after mount so the static HTML never carries a stale countdown.
  const [closeText, setCloseText] = useState(null);
  useEffect(() => {
    const tick = () => {
      const ms = PRESALE_CLOSES_AT - Date.now();
      if (ms <= 0) { setCloseText(null); setPastClose(true); return; }
      const d = Math.floor(ms / 86_400_000), h = Math.floor((ms / 3_600_000) % 24), m = Math.floor((ms / 60_000) % 60);
      setCloseText(d > 0 ? `${d}d ${h}h left` : `${h}h ${m}m left`);
    };
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);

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
            <a href={SITE.portal} className="pill" style={{ textDecoration: "none" }}><span className="dot" style={{ background: "var(--primary)" }} />Client portal live · independent audit under way</a>
            <h1 className="display">Commodity trade, settled on proof.</h1>
            <p className="lede">CrossLedger is settlement software for physical commodity trade. A smart contract created for each trade holds the buyer&apos;s stablecoins, the documents and inspection are examined on the platform, and the seller is paid only once they comply. Built by GDN Group, a commodity trading house, for the trades it does every day, and now onboarding the companies that will use it.</p>
            <div className="hero-actions">
              <a href={SITE.portal} className="btn btn-primary btn-lg">Open the client portal</a>
              <Link href="/contact" className="btn btn-outline btn-lg">Discuss a pilot trade</Link>
              <Link href="/how-it-works" className="btn btn-ghost btn-lg">How it works →</Link>
            </div>
            <p className="small muted" style={{ marginTop: 20 }}>
              CLXT presale: {pastClose ? "closed on 13 December 2026." : saleOpen ? <>open at {displayPrice} per CLXT{closeText ? <>, closing Sunday 13 December, 12:00 UTC ({closeText})</> : null}.</> : <>{CHECKOUT_UNAVAILABLE ? "purchases paused while the presale contract is replaced." : saleStatusText}</>}{" "}
              {pastClose ? <Link href="/token#market"><strong>Where CLXT trades →</strong></Link> : <a href="#presale"><strong>Buy CLXT →</strong></a>} · <a href="#security">Security status</a>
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
            <h2 className="h-card">Token, presale and security status</h2>
            <p>On-chain facts, the planned allocation, the vesting locks and the live presale, each linked to the chain so you can check it yourself.</p>
            <div className="hero-actions" style={{ marginTop: 18 }}>
              <a href="#token" className="btn btn-outline">CLXT token</a>
              <a href="#presale" className="btn btn-outline">Presale status</a>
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

      {/* ── Presale ── */}
      <section className="section section-soft">
        <div className="container presale">
          <div>
            <span className="eyebrow">Presale</span>
            <h2 className="h-section">{CHECKOUT_UNAVAILABLE ? "Purchases are paused while the contract is replaced." : "Buy CLXT with USDT on Ethereum."}</h2>
            {CHECKOUT_UNAVAILABLE ? (
              <>
                <p className="lede" style={{ marginTop: 16 }}>The first presale contract cannot complete a purchase: it expects USDT to return a value that mainnet USDT never returns, so every purchase reverts. No buyer funds were taken. A corrected contract has been written and tested against a copy of mainnet and goes live only after deployment and a live test purchase.</p>
                <div className="notice warn" style={{ marginTop: 24 }}>
                  {Icon.warn}
                  <div><p><strong>Do not send USDT or ETH directly to any contract address.</strong> Purchases will reopen here, and the new contract address will be announced on this site and on <a href="https://x.com/CrossLedgerCLX" target="_blank" rel="noopener">@CrossLedgerCLX</a>.</p></div>
                </div>
              </>
            ) : (
              <div className="steps">
                <div className="step"><div className="n">01</div><h4>Connect wallet</h4><p>MetaMask, WalletConnect, Coinbase Wallet and others, on desktop or mobile.</p></div>
                <div className="step"><div className="n">02</div><h4>Approve USDT</h4><p>Authorise the presale contract to spend the amount you enter.</p></div>
                <div className="step"><div className="n">03</div><h4>Buy</h4><p>Calls <code className="mono">buyWithUSDT</code> on the verified contract.</p></div>
                <div className="step"><div className="n">04</div><h4>Receive CLXT</h4><p>Tokens arrive in your wallet in the same transaction.</p></div>
              </div>
            )}
            <h3 className="h-card" style={{ marginTop: 40, marginBottom: 14 }}>Published stage plan</h3>
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>Stage</th><th className="num">Price</th><th className="num">CLXT per USDT</th><th className="num">Planned allocation</th></tr></thead>
                <tbody>{STAGES.map((s) => <tr key={s.name}><td>{s.name}</td><td className="num">{s.price}</td><td className="num">{s.rate}</td><td className="num">{s.cap} CLXT</td></tr>)}</tbody>
              </table>
            </div>
            <p className="small muted" style={{ marginTop: 12 }}>The contract sells at one owner-set rate; stages are a GDN commitment, not enforced in code. Stage prices are sale prices, not valuations. CrossLedger publishes no listing or target price. <Link href="/token">Presale contract details →</Link></p>
            <div className="card" style={{ marginTop: 28 }}>
              <h3 className="h-card" style={{ marginTop: 0 }}>Before you buy</h3>
              <p>You need <strong>USDT on Ethereum</strong> (ERC-20) in a self-custody wallet such as MetaMask, Coinbase Wallet, Trust Wallet or Ledger, plus a little ETH for network fees.</p>
              <p>If your USDT is on an exchange, withdraw it to your wallet address and choose the <strong>Ethereum (ERC-20)</strong> network. USDT sent on another network will not show in the presale box. Most wallets can also buy USDT in-app.</p>
              <p className="small muted">Questions before buying: <a href={`mailto:${SITE.email}?subject=CLXT%20presale`}>{SITE.email}</a>.</p>
            </div>
          </div>

          <div id="presale" className="widget" ref={presaleRef}>
            <h3><img className="coin" src="/clxt-coin-64.png" srcSet="/clxt-coin-64.png 1x, /clxt-coin-128.png 2x" width="30" height="30" alt="" />CLXT presale</h3>
            <div className="sub">{CHECKOUT_UNAVAILABLE ? "CHECKOUT PAUSED · CONTRACT REPLACEMENT IN PROGRESS" : `CONTRACT ${shortAddr(PRESALE_ADDRESS)} · ETHEREUM`}</div>
            {pastClose && <div className="widget-msg" role="status">The presale closed on 13 December 2026 at 12:00 UTC. CLXT trading on MintMe, an independent exchange, has not opened yet. We will announce it on <a href="https://x.com/CrossLedgerCLX" target="_blank" rel="noopener">@CrossLedgerCLX</a> as soon as it does. <Link href="/token#market">Where CLXT trades →</Link></div>}
            {saleOpen && closeText && <div className="row"><span className="k">Presale closes</span><span className="v">13 Dec, 12:00 UTC · {closeText}</span></div>}
            <div className="row"><span className="k">Current price</span><span className="v">{displayPrice}</span></div>
            <div className="row"><span className="k">Minimum purchase</span><span className="v">{fmtUsdtExact(minPurchaseWei)}</span></div>
            <div className="row"><span className="k">CLXT available</span><span className="v">{availableClxtWei === null ? "—" : Number(formatUnits(availableClxtWei, 18)).toLocaleString("en-US", { maximumFractionDigits: 0 })}</span></div>
            <div className="row"><span className="k">Wallet</span><span className={`v ${walletStatus[1]}`}>{walletStatus[0]}</span></div>
            <div className="row"><span className="k">USDT balance</span><span className="v">{isConnected && chainOk ? fmtUsdt(usdtBalance) : "—"}</span></div>
            <div className="row"><span className="k">Approved allowance</span><span className="v">{isConnected && chainOk ? fmtUsdt(usdtAllowance) : "—"}</span></div>
            <div className="pills">
              {quickAmounts.map((amt) => (
                <button key={amt} type="button" disabled={CHECKOUT_UNAVAILABLE} onClick={() => setUsdtAmount(String(amt))}>{amt}</button>
              ))}
            </div>
            <label className="visually-hidden" htmlFor="usdt-amount">Amount in USDT</label>
            <input id="usdt-amount" type="text" inputMode="decimal" autoComplete="off" placeholder="Amount in USDT" value={usdtAmount} disabled={CHECKOUT_UNAVAILABLE} onChange={(e) => setUsdtAmount(e.target.value.replace(/[^0-9.]/g, ""))} />
            <div className="row"><span className="k">You receive</span><span className="v">{estimatedClxt}</span></div>
            {amountWei > 0n && minPurchaseWei !== null && amountWei < minPurchaseWei && <div className="widget-msg error" role="status">The minimum purchase is {fmtUsdtExact(minPurchaseWei)}.</div>}
            {soldOut
              ? <div className="widget-msg error" role="status">The presale has fewer CLXT left than a minimum purchase, so no purchase can be filled right now.</div>
              : amountValid && expectedClxtWei > 0n && availableClxtWei !== null && !hasInventory && <div className="widget-msg error" role="status">Only {Number(formatUnits(availableClxtWei, 18)).toLocaleString("en-US", { maximumFractionDigits: 0 })} CLXT remain in the presale. Enter a smaller amount.</div>}
            {isConnected && chainOk && amountValid && usdtBalance !== undefined && !hasBalance && <div className="widget-msg error" role="status">Your wallet holds {fmtUsdtExact(usdtBalance)}. Enter a smaller amount or add USDT to your wallet.</div>}
            <div className="tos">
              <label>
                <input type="checkbox" checked={tosChecked} disabled={CHECKOUT_UNAVAILABLE} onChange={(e) => setTosChecked(e.target.checked)} />
                <span>I have read the <a href="#risk">risk disclosure</a> and <a href="#security">jurisdictional restrictions</a>, I am not a resident of a restricted jurisdiction, and I am using funds I can afford to lose.</span>
              </label>
            </div>
            <div className="actions">
              <button type="button" className="btn btn-outline" onClick={btn.leftAction} disabled={btn.leftDisabled}>{btn.left}</button>
              <button type="button" className="btn btn-primary" onClick={btn.rightAction} disabled={btn.rightDisabled}>{btn.right}</button>
            </div>
            {statusMsg && (
              <div className={`widget-msg ${statusMsg.kind}`} role="status">
                {statusMsg.text}
                {statusMsg.txHash && <> <a href={`https://etherscan.io/tx/${statusMsg.txHash}`} target="_blank" rel="noopener">View transaction ↗</a></>}
              </div>
            )}
            {purchased && <AddTokenButton />}
            <div className="widget-note">
              {CHECKOUT_UNAVAILABLE
                ? <>Purchases are paused. Questions: <a href={`mailto:${SITE.email}?subject=CLXT%20presale`}>{SITE.email}</a>.</>
                : <>CLXT token: <a href={`https://etherscan.io/token/${CONTRACTS.clxt}`} target="_blank" rel="noopener" className="mono">{shortAddr(CONTRACTS.clxt)}</a>. Check the address before you buy. The minimum is enforced by the contract. If the rate changes before your purchase confirms so that you would receive fewer CLXT than quoted, the purchase reverts instead.</>}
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
            <div className="card"><span className="tag">In progress</span><h3 className="h-card">Independent audit</h3><p>Hashlock, an Australian smart-contract security firm, has begun its independent audit of the CLXT token and presale contracts. The platform&apos;s trade contracts are audited before they hold any third-party funds.</p><div className="card-meta">The report will be published here when it is complete</div></div>
            <div className="card"><span className="tag ok">Verified source</span><h3 className="h-card">Standard token contract</h3><p>CLXT is the unmodified OpenZeppelin ERC-20: a fixed supply of 1,000,000,000, no owner, no mint, no pause and no transfer fees. Its source is verified on Etherscan as an exact match.</p><div className="card-meta"><Link href="/token">Token facts →</Link> · <a href={`https://etherscan.io/token/${CONTRACTS.clxt}#code`} target="_blank" rel="noopener">Source ↗</a></div></div>
            <div className="card"><span className="tag ok">Verified source</span><h3 className="h-card">Presale contract</h3><p>Purchases go through <code className="mono">buyWithUSDT</code>, with an on-chain guard so you never receive fewer CLXT than quoted. The owner can set the sale rate, minimum purchase and treasury, pause sales and withdraw unsold tokens.</p><div className="card-meta"><a href={`https://etherscan.io/address/${CONTRACTS.presale}#code`} target="_blank" rel="noopener">Presale source ↗</a></div></div>
            <div className="card"><span className="tag ok">Locked on-chain</span><h3 className="h-card">Vesting locks</h3><p>60% of supply sits in three non-cancelable Sablier vesting streams: ecosystem incentives, founders and team, and exchange liquidity. Nobody, including GDN, can release them early.</p><div className="card-meta"><Link href="/token">Every holder and lock →</Link></div></div>
            <div className="card"><span className="tag ok">Advice received</span><h3 className="h-card">Australian regulatory position</h3><p>GDN Enterprise Pty Ltd is ASIC-registered and does not hold an Australian Financial Services Licence. GDN has received Australian legal advice and, on that advice, Australian residents may take part in the presale.</p><div className="card-meta">ACN {SITE.acn}</div></div>
            <div className="card"><span className="tag ok">Open</span><h3 className="h-card">Vulnerability disclosure</h3><p>Report vulnerabilities in the deployed contracts through the contact form. Reproducible findings are eligible for CLXT bounty rewards graded by severity.</p><div className="card-meta"><Link href="/contact">Report an issue →</Link></div></div>
          </div>
          <div className="card" style={{ marginTop: 20 }}>
            <h3 className="h-card" style={{ marginTop: 0 }}>Jurisdictional restrictions</h3>
            <p>CLXT is <strong>not offered</strong> to residents of Canada, the People&apos;s Republic of China, North Korea, Iran, Syria, Cuba, or any jurisdiction subject to comprehensive sanctions or where the offer would require a licence or registration GDN does not hold. The purchase interface is disabled for visitors whose IP address resolves to a restricted jurisdiction. That screen is not proof of residence or identity, and each participant is responsible for confirming eligibility under their own law.</p>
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
            <div className="road"><div className="phase">PHASE 1 · DONE</div><h4>Foundation</h4><ul><li>✓ Token and presale contracts verified on Etherscan</li><li>✓ 60% of supply locked in vesting</li><li>✓ Australian legal advice received</li><li>✓ Client portal live: onboarding, KYC and sanctions screening</li><li>✓ Deal workflow built: offers, documents, inspection, examination and disputes</li></ul></div>
            <div className="road active"><div className="phase">PHASE 2 · NOW</div><h4>First trades</h4><ul><li>Token and presale audit by Hashlock (under way)</li><li>Platform contract audit, then deployment on Ethereum</li><li>Comfort letters and trade instruments open</li><li>Pilot trades on GDN&apos;s desk</li></ul></div>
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
          <details className="faq"><summary>Can I buy CLXT right now?</summary><div className="answer"><p>{CHECKOUT_UNAVAILABLE ? "Not yet. The first presale contract cannot complete purchases, so the checkout is paused. A corrected contract has been tested and will go live after deployment and a live test purchase. Do not send funds directly to any contract." : pastClose ? <>The presale has closed. CLXT trading on MintMe, an independent exchange, has not opened yet. We will announce it on <a href="https://x.com/CrossLedgerCLX" target="_blank" rel="noopener">@CrossLedgerCLX</a> as soon as it does. <Link href="/token#market">Where CLXT trades →</Link></> : "Yes, from the presale widget on this page, unless you are in a restricted jurisdiction."}</p></div></details>
          <details className="faq"><summary>{pastClose ? "When did the presale close?" : "When does the presale close?"}</summary><div className="answer"><p>Sunday 13 December 2026 at 12:00 UTC (10pm AEST). The close was first extended from 15 to 22 November, and then to 13 December, as announced on <a href="https://x.com/CrossLedgerCLX" target="_blank" rel="noopener">@CrossLedgerCLX</a>.</p></div></details>
          <details className="faq"><summary>Which contract is CLXT?</summary><div className="answer"><p>CLXT is <a href={`https://etherscan.io/token/${CONTRACTS.clxt}`} target="_blank" rel="noopener" className="mono">{CONTRACTS.clxt}</a> on Ethereum, the standard OpenZeppelin ERC-20 with a fixed supply and no owner. Add it to your wallet from this page, and buy only here or through the verified presale contract. An earlier CLXT contract, {shortAddr(CONTRACTS.clxtRetired)}, is retired: do not buy it or accept it as CLXT. <Link href="/token#migration">Token facts →</Link></p></div></details>
          <details className="faq"><summary>How do I get USDT on Ethereum?</summary><div className="answer"><p>Buy USDT on an exchange and withdraw it to your own wallet on the Ethereum (ERC-20) network, or buy it inside MetaMask, Coinbase Wallet or Trust Wallet. Keep a little ETH in the same wallet for network fees. USDT on Tron, BNB Chain or other networks will not work with the presale.</p></div></details>
          <details className="faq"><summary>What are the presale prices?</summary><div className="answer"><p>{pastClose ? "The presale ran at US$0.10 and closed on 13 December 2026. Stages 2, 3 and 4 of the published plan were not held." : "The published plan is US$0.10, US$0.20, US$0.25 and US$0.50 across four stages. The contract sells at a single owner-set rate and does not enforce stages; the plan is a commitment by GDN."} These are sale prices, not valuations, and CrossLedger publishes no listing or target price.</p></div></details>
          <details className="faq"><summary>What is the minimum purchase?</summary><div className="answer"><p>The contract enforces the minimum on-chain{minPurchaseWei !== null ? <>, currently {fmtUsdtExact(minPurchaseWei)}</> : null}, and the presale box above always shows the live figure.</p></div></details>
          <details className="faq"><summary>Is the code audited?</summary><div className="answer"><p>The independent audit is under way. Hashlock, an Australian smart-contract security firm, is auditing the CLXT token and presale contracts, and the report will be published on this site. Until then, treat the contracts as unaudited. The platform&apos;s trade contracts will be audited before they hold any third-party funds.</p></div></details>
          <details className="faq"><summary>What wallets work?</summary><div className="answer"><p>Any Ethereum wallet supporting WalletConnect, including MetaMask, Coinbase Wallet, Trust Wallet, Rainbow and Ledger. On mobile, open this site in your wallet&apos;s browser or scan the WalletConnect QR code.</p></div></details>
          <details className="faq"><summary>How is GDN regulated in Australia?</summary><div className="answer"><p>GDN Enterprise Pty Ltd is an Australian proprietary company registered with ASIC. It does not hold an Australian Financial Services Licence. GDN has received Australian legal advice and, on that advice, Australian residents may take part in the presale. Digital asset regulation in Australia is being reformed and the position may change.</p></div></details>
          <details className="faq"><summary>Who can take part?</summary><div className="answer"><p>CLXT is not offered to residents of Canada, China, North Korea, Iran, Syria, Cuba or other comprehensively sanctioned jurisdictions. The IP-based screen is not proof of residence, so confirming eligibility under your own law is your responsibility.</p></div></details>
          <details className="faq"><summary>What are the main risks?</summary><div className="answer"><p>Total loss, development risk, smart-contract risk (the independent audit is under way and not yet complete), concentration of supply (60% is locked, but 38% sits unlocked in the owner address), regulatory change, and a thin market: CLXT has a single exchange listing, opening 13 December 2026, and you may be unable to sell at the price you want, or at all. Read the <Link href="/whitepaper#risks">full risk factors</Link>.</p></div></details>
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
