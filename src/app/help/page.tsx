import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import { baseMetadata } from '@/lib/site.mjs';

const faqGroups = [
  {
    title: 'Shipping',
    items: [
      ['Where do orders ship?', 'The static storefront does not ship products. The launch policy expects United States shipping after commerce services are enabled.'],
      ['When will I see delivery timing?', 'Processing windows, delivery estimates, taxes, and shipping costs should appear before payment in the live checkout.']
    ]
  },
  {
    title: 'Returns',
    items: [
      ['How do I start a return?', 'Use the returns page with your order number, email, product, and reason. The static form saves the request in this browser only.'],
      ['Are opened products returnable?', 'Beauty products may be final sale after opening unless support confirms an exception. Final rules require legal review before launch.']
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
      ['Is an account created?', 'No. Account activity on this static storefront stays in your browser.'],
      ['Do privacy choices transmit?', 'No. Privacy and cookie choices are stored on this device until live consent services are connected.']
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
  description: 'Find shipping, returns, account, ingredient, privacy, and product issue answers for AURELIA LABS.',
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
