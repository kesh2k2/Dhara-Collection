'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export default function FAQPage() {
  // Accordion State: කුමන ප්‍රශ්නය විවෘත කර තිබේද යන්න තබා ගැනීමට
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqs = [
    {
      question: "How do I rent a saree or jewelry from Dhāra?",
      answer: "Simply browse our 'Collections' page, click on any product you like, select 'Rent' from the modal, choose your 'From' and 'To' dates, and confirm your order. You will receive an Order ID and we will contact you via WhatsApp to finalize the rental process."
    },
    {
      question: "Is there a security deposit required for rentals?",
      answer: "Yes, a refundable security deposit of LKR 2,000 is collected for all rentals. This deposit is fully refunded within 3 working days after we receive the item back in its original condition with no damages or stains."
    },
    {
      question: "What happens if I return the item late?",
      answer: "We understand delays can happen! However, a late return penalty of LKR 1,000 per day will be deducted from your security deposit for any items returned after the agreed 'To' date without prior notification."
    },
    {
      question: "Can I purchase the item I rented?",
      answer: "Absolutely! If you fall in love with an item, you can switch from 'Rent' to 'Buy' directly in the modal. We will deduct the rental amount already paid from the total purchase price and arrange the final purchase."
    },
    {
      question: "Who is responsible for cleaning the items?",
      answer: "We handle all the professional cleaning and sanitization! All our sarees and jewelry are thoroughly dry-cleaned by experts before and after every rental, ensuring they are pristine and ready for you."
    },
    {
      question: "Do you offer delivery outside of Kandy?",
      answer: "Yes, we offer island-wide delivery via registered courier services. Standard delivery takes 1-2 business days for major cities. You can select your preferred delivery method during the order confirmation call."
    },
    {
      question: "How do I cancel my rental order?",
      answer: "You can cancel your order by contacting us via WhatsApp or email. Cancellations made 48 hours prior to the pickup date receive a full refund. Cancellations within 24 hours incur a 50% cancellation fee."
    },
    {
      question: "What if the product I receive is defective?",
      answer: "We inspect every product rigorously before shipping. However, if you receive a defective or damaged item, please notify us immediately via WhatsApp. We will arrange a free replacement or a full refund right away."
    }
  ];

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-16 bg-[#FDFBF7] relative overflow-hidden">
      
      {/* Background Aesthetic Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#C5A358]/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#C5A358]/5 rounded-full blur-[100px] pointer-events-none -z-10"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Back Button */}
        <Link href="/" className="inline-flex items-center gap-2 text-zinc-500 hover:text-[#C5A358] transition-colors mb-8 text-sm font-medium">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        {/* Header */}
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-zinc-100 mb-10">
          <div className="flex items-center gap-3 mb-4 text-[#C5A358]">
            <HelpCircle size={28} />
            <span className="text-xs font-bold uppercase tracking-wider">Support</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-serif text-zinc-900 mb-3">Frequently Asked Questions</h1>
          <p className="text-sm text-zinc-500 font-light">Find quick answers to the most common questions about our rentals, purchases, and policies.</p>
        </div>

        {/* Modern Accordion List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div 
              key={index} 
              className="bg-white rounded-2xl border border-zinc-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
            >
              {/* Question Header */}
              <button
                onClick={() => toggleAccordion(index)}
                className="w-full flex items-center justify-between p-6 md:p-8 text-left focus:outline-none"
              >
                <span className="text-base md:text-lg font-serif text-zinc-900 pr-6 leading-snug">
                  {faq.question}
                </span>
                <div className="flex-shrink-0 text-[#C5A358]">
                  {openIndex === index ? (
                    <ChevronUp size={20} />
                  ) : (
                    <ChevronDown size={20} />
                  )}
                </div>
              </button>

              {/* Answer Body (Accordion Content) */}
              <div 
                className={`transition-all duration-300 ease-in-out overflow-hidden ${
                  openIndex === index ? 'max-h-[300px] opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className="px-6 pb-6 md:px-8 md:pb-8 pt-0 border-t border-zinc-50/50">
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Support Footer */}
        <div className="mt-12 text-center p-6 bg-white/60 border border-zinc-100 rounded-2xl backdrop-blur-sm">
          <p className="text-sm text-zinc-500">
            Couldn't find what you were looking for? Reach out to us directly.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-4 text-xs md:text-sm">
            <span className="flex items-center gap-1 text-[#C5A358] font-medium">
              📞 0719780880
            </span>
            <span className="text-zinc-300">|</span>
            <span className="flex items-center gap-1 text-[#C5A358] font-medium">
              ✉️ hello@dharacollection.com
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}