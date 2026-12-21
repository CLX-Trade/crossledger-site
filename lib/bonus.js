// CLXT Holder Bonus, terms ref GDN-CLXT-HB-001 Rev 1, published 22 December 2026 (Gui: starts now, 20M pool, hold to 11 April).
// The same wording is in public/CLXT-Holder-Bonus-Terms.pdf: change both together.
export const BONUS = {
  ref: "GDN-CLXT-HB-001 Rev 1",
  pool: 20_000_000,
  opens: "2026-12-21T22:00:00Z",        // 8:00 am Tue 22 Dec 2026, Brisbane (UTC+10, no daylight saving)
  closes: "2027-02-09T23:00:00Z",       // 9:00 am Wed 10 Feb 2027
  registerBy: "2027-02-16T23:00:00Z",   // 9:00 am Wed 17 Feb 2027
  holdUntil: "2027-04-10T23:00:00Z",    // 9:00 am Sun 11 Apr 2027
  // Fill in before the purchase period ends (clause 1.4), and update reserved as registrations come in (clause 1.5).
  poolWallet: null,
  reserved: 0,
  pdf: "/CLXT-Holder-Bonus-Terms.pdf",
  form: "https://formspree.io/f/mlgpnvbk",
};

export const TERMS = [
  { h: "The bonus", c: [
    ["Amount.", "The bonus is 50 CLXT for every 100 CLXT in your qualifying amount (50%)."],
    ["Minimum.", "You must buy at least 1,000 CLXT."],
    ["Limit.", "The most one person can receive is 50,000 bonus CLXT, on 100,000 CLXT bought."],
    ["Pool.", "The pool is 20,000,000 CLXT in total. On 22 December 2026 it is held in the closed presale contract, 0x04cC47B073d21AeD5394d98CD252066E4F0f6Fc3, where anyone can see it on Ethereum. GDN will move it to a separate wallet, and publish that address on crossledger.trade, before the purchase period ends."],
    ["Order.", "The pool is reserved in the order complete registrations are received. A registration is complete when it has every detail in clause 2.3 and the Ethereum record shows the CLXT in the registered wallet. GDN confirms by email the amount reserved, which may be less than the full bonus if the pool is nearly used. If a registration is refused, its share goes back to the pool for the next person. GDN will publish the amount left and will close the offer when the pool is fully reserved."],
    ["Number of tokens, not value.", "The bonus is a fixed number of tokens. It does not depend on the market price, and GDN makes no promise about what it will be worth."],
  ] },
  { h: "How to take part", c: [
    ["Buy.", "Buy CLXT on MintMe during the purchase period, with a MintMe account or through MintMe DEX. Purchases made before the purchase period opens or after it ends do not count."],
    ["Move it to your own wallet.", "If you bought with a MintMe account, withdraw the CLXT to an Ethereum wallet you control. It must arrive no later than 7 days after the purchase period ends. MintMe and the Ethereum network may charge you a fee."],
    ["Register.", "Complete the form on crossledger.trade no later than 7 days after the purchase period ends, with your name, country of residence, email address, your wallet address and the transaction or transactions that brought the CLXT to your wallet. The form opens with the purchase period."],
    ["Hold.", "Keep the CLXT in the registered wallet from the day you register until the holding date."],
    ["What GDN will never ask for.", "GDN will never ask for your recovery phrase, your private key or a payment. Do not post your wallet address or your holdings in public replies."],
  ] },
  { h: "Your qualifying amount", c: [
    ["", "Your qualifying amount is the CLXT you bought on MintMe during the purchase period and moved to the registered wallet, less any CLXT you sold or sent away during that time."],
    ["", "GDN will look at the lowest balance the registered wallet held at any time between registration and the holding date. If that is below your qualifying amount, the lowest balance becomes your qualifying amount, and adding CLXT later does not restore it. If it is below 1,000 CLXT, no bonus is due. Other CLXT in the wallet never increases the bonus."],
    ["", "GDN will check purchases and balances against the public Ethereum record. CLXT left in a MintMe account cannot be checked in this way and does not count."],
  ] },
  { h: "Who can take part", c: [
    ["", "You must be at least 18 years old and allowed to buy CLXT where you live. One registration is allowed per person."],
    ["", "The offer is not open to residents of Canada, the People's Republic of China, North Korea, Iran, Syria or Cuba or, for this first offer, the United States."],
    ["", "Directors, staff and contractors of GDN and its group, their immediate families, and MintMe and its staff cannot take part."],
    ["", "GDN will ask for proof of identity and residence before it pays a bonus of more than 10,000 CLXT, and may ask in any other case. If one person has registered more than once, only the first registration counts."],
  ] },
  { h: "Fair trading", p: "A registration is refused if the purchase was made from the buyer's own sell order, or by arrangement with another person to create the look of trading, or with more than one registration or with automated accounts. GDN will give its reason by email, and the person has 14 days to answer before the decision is final." },
  { h: "Payment of the bonus", p: "GDN will send the bonus CLXT to the registered wallet within 14 days after the holding date and will pay the network fee. If a transfer fails, GDN will contact the person by email and send it again within 14 days of being given a working wallet address. No cash is paid in its place. Bonus CLXT left in the pool returns to GDN's treasury, and GDN will publish the amount." },
  { h: "What you should know before you buy", c: [
    ["High risk.", "You could lose all the money you use to buy CLXT. The market is new and thin, and you may be unable to sell at the price you want, or at all, during or after the holding period."],
    ["GDN is a seller.", "GDN has its own sell orders on MintMe and receives the money from them. This offer encourages purchases from which GDN may benefit."],
    ["More tokens in circulation.", "The bonus puts up to 20,000,000 more CLXT in public hands. That may lower the price."],
    ["Vesting release during the holding period.", "From 6 April 2027, 350,000,000 CLXT held in vesting for ecosystem and trade incentives begins to be released to GDN, continuously until 6 October 2029."],
    ["No advice.", "These terms are not financial, legal or tax advice. You are responsible for any tax on the bonus."],
  ] },
  { h: "General", c: [
    ["Changes.", "GDN may close the offer early or change these terms by notice on crossledger.trade. A change will not reduce the bonus of a person who has already registered and continues to meet these terms, unless the law requires it."],
    ["Platforms.", "MintMe, CoinGabbar, X and Telegram do not sponsor, run or endorse this offer."],
    ["Privacy.", "GDN uses your registration details only to run this offer, under the privacy notice on crossledger.trade."],
    ["Your rights.", "Nothing in these terms limits rights you have under the Australian Consumer Law or any other law that cannot be excluded."],
    ["Law.", "The law of Queensland, Australia applies. Questions go to info@crossledger.trade."],
  ] },
];
