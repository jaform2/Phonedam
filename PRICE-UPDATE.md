# PhoneDam BD — দাম আপডেট / Price update guide

দাম কমলে-বাড়লে তিনভাবে আপডেট করা যায়। যেকোনো একটা করলেই site-এ নতুন দাম,
আগের দাম (কমেছে/বেড়েছে বোঝা যায়) আর যাচাইয়ের তারিখ দেখাবে।

## ১) সবচেয়ে সহজ: Admin dashboard (deploy লাগে না)
Site-এর Admin-এ login করে phone edit করে দাম বদলাও। Firestore-এ save হয়,
সঙ্গে সঙ্গে live site-এ দেখায়। এটা বাকি সবকিছুর উপরে প্রাধান্য পায়।

## ২) prices.json (এক file বদলে push)
`public/prices.json`-এ model id দিয়ে নতুন দাম বসাও:

```json
{
  "updatedAt": "2026-12-16",
  "prices": {
    "samsung-galaxy-a56-5g": {
      "officialBDT": 59999,
      "unofficialBDT": 43900,
      "lastVerified": "2026-12-16",
      "sourceName": "দোকানের নাম",
      "sourceUrl": "https://…"
    }
  }
}
```

Commit + push করলেই GitHub Pages নিজে deploy হবে। Site runtime-এ এই file পড়ে,
তাই catalog code ছোঁয়ার দরকার নেই।

## ৩) Script দিয়ে একসাথে অনেক দাম
`updates.json` বা `updates.csv` বানিয়ে:

```bash
bun run prices:update -- updates.json
bun run prices:check        # ৩০ দিনের বেশি পুরনো যাচাই কোনগুলো
```

Script আগের দাম নিজে রেখে দেয় (previous price), তারিখ বসায়।
তারপর commit + push।

## নিয়ম
- সপ্তাহে অন্তত একবার জনপ্রিয় মডেলগুলোর দাম যাচাই করো; মাসে একবার পুরো list।
- দাম যেখান থেকে নিলে সেই source-এর নাম/link দাও; আন্দাজে দাম বসিও না।
- দাম না জানলে খালি রাখো — ভুল দামের চেয়ে দাম না থাকা ভালো।
- নতুন মডেল যোগ করলে: `src/data/marketExpansion.ts`-এ entry দাও, তারপর
  `bun run images:generate && bun run sitemap:generate`, তারপর push।
