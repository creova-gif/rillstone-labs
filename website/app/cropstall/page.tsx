import type { Metadata } from 'next';
import Link from 'next/link';
import { Store, ShieldCheck, Banknote, Leaf, Search, FileCheck } from 'lucide-react';
import Reveal from '@/components/Reveal';

export const metadata: Metadata = {
  title: 'CropStall — Marketplace',
  description:
    'The Rillstone Labs marketplace: verified coffee, tea, and horticulture lots listed by real cooperatives, settled through escrowed mobile-money payouts.',
};

const features = [
  { icon: Leaf, title: 'Verified lots only', body: 'Every listing comes from a FarmMantle cooperative with EUDR traceability evidence attached — plot boundaries, member consent, and lot checksums.' },
  { icon: Search, title: 'Real listings, real prices', body: 'Buyers see what cooperatives actually recorded at intake — weight, grade, and price — not scraped or estimated figures.' },
  { icon: ShieldCheck, title: 'Escrow-style settlement', body: 'Funds are tracked as protected until quality is verified at fulfillment. Payouts dispatch through approval-gated mobile money.' },
  { icon: Banknote, title: 'Transparent commission', body: 'A flat 5% per transaction. No listing fees, no subscription, no hidden charges — the price you see is the price you pay.' },
  { icon: FileCheck, title: 'Counter-offers & contracts', body: 'Buyers can submit counter offers that route back to the cooperative for a human decision — negotiations stay on the record.' },
  { icon: Store, title: 'From listing to payout', body: 'Order → fulfillment → quality check → settlement. Every step produces a record both sides can reconcile.' },
];

export default function CropStallPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">For buyers · 5% per transaction</span>
            <h1>CropStall — buy verified, pay transparently</h1>
            <p>
              Coffee, tea, and horticulture lots listed by cooperatives you can
              actually trace. Settlement through escrowed mobile money — no
              middlemen skimming the spread.
            </p>
            <div className="hero-actions" style={{ marginTop: 36 }}>
              <Link href="/contact" className="btn btn-primary">List your requirements</Link>
              <Link href="/farmmantle" className="btn btn-ghost">How verification works →</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal className="section-head">
            <h2>What makes a lot trustworthy</h2>
            <p>A CropStall listing isn't a PDF and a phone number. It's a record chain.</p>
          </Reveal>
          <div className="grid-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <Reveal key={f.title}>
                  <div className="card">
                    <div className="card-icon"><Icon size={22} strokeWidth={1.75} /></div>
                    <h3>{f.title}</h3>
                    <p>{f.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="wrap">
          <Reveal className="section-head">
            <h2>How a transaction flows</h2>
            <p>Every stage leaves evidence — for the buyer, the cooperative, and the auditor.</p>
          </Reveal>
          <div className="flow">
            <div className="flow-step">
              <span className="flow-num">01</span>
              <div>
                <h3>Discover &amp; offer</h3>
                <p>Browse verified lots, request samples or certificates, and submit a counter offer.</p>
              </div>
            </div>
            <div className="flow-step">
              <span className="flow-num">02</span>
              <div>
                <h3>Agree &amp; escrow</h3>
                <p>The cooperative accepts. Funds are marked protected — not "sent" — until fulfillment is confirmed.</p>
              </div>
            </div>
            <div className="flow-step">
              <span className="flow-num">03</span>
              <div>
                <h3>Fulfill &amp; settle</h3>
                <p>Delivery is recorded, quality checked, and the payout dispatches to the cooperative's mobile-money batch.</p>
              </div>
            </div>
          </div>
          <Reveal>
            <p className="price-footnote">
              Settlement speed depends on the mobile-money provider in each market.
              Where a provider isn't configured, batches stay pending until approved
              and dispatched — we never show money as sent when it isn't.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap">
          <Reveal>
            <h2>Sourcing traceable coffee, tea, or produce?</h2>
            <p>Tell us what you buy, the volumes, and where you need delivery.</p>
            <Link href="/contact" className="btn btn-primary">Talk to us</Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
