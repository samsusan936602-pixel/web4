import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import { baseMetadata } from '@/lib/site.mjs';

const faqGroups = [
  {
    title: 'Shipping',
    items: [
      ['Where do orders ship?', 'ORSC MAKEYON ships eligible orders within the United States and U.S. territories unless checkout or the product page states otherwise.'],
      ['When will I see delivery timing?', 'Processing windows, delivery estimates, taxes, and shipping costs appear before payment.']
    ]
  },
  {
    title: 'Returns',
    items: [
      ['How do I start a return?', 'Use the returns page with your order number, email, product, and reason. Support will review eligibility and next steps.'],
      ['Are opened products returnable?', 'Beauty products may be final sale after opening unless support confirms an exception under the Returns & Exchanges policy.']
    ]
  },
  {
    title: 'Ingredients',
    items: [
      ['Where can I review INCI?', 'Each product page includes INCI, format, scent, usage directions, warnings, and packaging notes where available.'],
      ['What if packaging differs?', 'The package on the item received is the final reference. Contact support with photos if you have questions.']
    ]
  },
  {
    title: 'Account and privacy',
    items: [
      ['How are account details used?', 'Account details support order review, saved addresses, wishlist, returns, and privacy request workflows.'],
      ['How do privacy choices work?', 'Privacy and cookie choices control analytics, marketing, preferences, and sale or sharing opt-out settings where required.']
    ]
  },
  {
    title: 'Product issue reporting',
    items: [
      ['What should I include?', 'Product name, SKU, lot code, date used, photos if available, and a clear description help support review.'],
      ['Where should urgent issues go?', 'If you need urgent assistance, contact local emergency services or a qualified professional.']
    ]
  }
];

export const metadata: Metadata = baseMetadata({
  title: 'Help Center',
  description: 'Find shipping, returns, account, ingredient, privacy, and product issue answers for ORSC MAKEYON.',
  path: '/help'
}) as Metadata;

export default function HelpPage() {
  return (
    <main className="commerce-page">
      <SubpageHeader />
      <section className="account-portal support-page">
        <div className="commerce-panel account-welcome">
          <span className="contract-label">Help center</span>
          <h1>Answers for thoughtful shopping.</h1>
          <p>Browse support topics, then contact customer care or start a return from the dedicated forms.</p>
          <div className="checkout-actions">
            <a className="primary" href="/contact">Contact support</a>
            <a className="secondary" href="/returns">Start a return</a>
            <a className="secondary" href="/orders">Order lookup</a>
          </div>
        </div>
        <div className="policy-sections">
          {faqGroups.map((group) => (
            <section key={group.title} className="commerce-panel">
              <h2>{group.title}</h2>
              {group.items.map(([question, answer]) => (
                <article key={question} className="support-faq-item">
                  <h3>{question}</h3>
                  <p>{answer}</p>
                </article>
              ))}
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
