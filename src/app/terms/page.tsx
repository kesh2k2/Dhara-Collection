'use client';

import Link from 'next/link';
import { ArrowLeft, Shield, FileText, Scale, Calendar, CreditCard } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-16 bg-[#FDFBF7] relative overflow-hidden">
      {/* Background Aesthetic */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#C5A358]/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <Link href="/" className="inline-flex items-center gap-2 text-zinc-500 hover:text-[#C5A358] transition-colors mb-6 text-sm font-medium">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        {/* Header */}
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-zinc-100 mb-8">
          <div className="flex items-center gap-3 mb-4 text-[#C5A358]">
            <FileText size={28} />
            <span className="text-xs font-bold uppercase tracking-wider">Legal</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-serif text-zinc-900 mb-4">Terms & Conditions</h1>
          <p className="text-sm text-zinc-500 font-light">Last updated: August 2026. Please read these terms carefully before renting or purchasing from Dhāra Collection.</p>
        </div>

        {/* Content Sections */}
        <div className="space-y-8">
          
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-zinc-100">
            <div className="flex items-center gap-3 mb-4 text-[#C5A358]">
              <Calendar size={20} />
              <h2 className="text-xl font-serif text-zinc-900">1. Rental Terms & Conditions</h2>
            </div>
            <ul className="space-y-4 text-sm text-zinc-600 leading-relaxed list-disc pl-5">
              <li><strong>Rental Period:</strong> The rental period begins on the selected "From" date and ends on the selected "To" date. Late returns will incur a penalty of <strong>LKR 1,000 per day</strong>.</li>
              <li><strong>Damage & Loss:</strong> The customer is fully responsible for the product during the rental period. Any damage, stains, or loss will result in a full replacement cost charge (equal to the Purchase Price).</li>
              <li><strong>Security Deposit:</strong> A refundable security deposit of <strong>LKR 2,000</strong> may be collected upon delivery, which will be returned within 3 days of return if no damages are found.</li>
              <li><strong>Cleaning & Maintenance:</strong> All items are professionally cleaned before and after rental. Customers are requested to handle with care; however, normal wear and tear is acceptable.</li>
            </ul>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-zinc-100">
            <div className="flex items-center gap-3 mb-4 text-[#C5A358]">
              <CreditCard size={20} />
              <h2 className="text-xl font-serif text-zinc-900">2. Purchase & Payment Policy</h2>
            </div>
            <ul className="space-y-4 text-sm text-zinc-600 leading-relaxed list-disc pl-5">
              <li><strong>Pricing:</strong> All prices listed on the website are in Sri Lankan Rupees (LKR) and are exclusive of any applicable taxes.</li>
              <li><strong>Payment:</strong> Payments for purchases and rentals are processed via bank transfer or cash on delivery (subject to location). Full payment must be made before dispatch.</li>
              <li><strong>Order Confirmation:</strong> An order is confirmed only after we receive the payment and send a confirmation via WhatsApp/Email with an Order ID.</li>
            </ul>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-zinc-100">
            <div className="flex items-center gap-3 mb-4 text-[#C5A358]">
              <Scale size={20} />
              <h2 className="text-xl font-serif text-zinc-900">3. Cancellation & Refund Policy</h2>
            </div>
            <ul className="space-y-4 text-sm text-zinc-600 leading-relaxed list-disc pl-5">
              <li><strong>Rental Cancellations:</strong> Cancellations made 48 hours before the pickup date will receive a full refund. Cancellations made within 24 hours may incur a <strong>50% cancellation fee</strong>.</li>
              <li><strong>Purchase Returns:</strong> We offer a <strong>7-day return policy</strong> for items that are unworn, in original packaging, and with tags attached. Shipping costs are non-refundable.</li>
              <li><strong>Defective Items:</strong> If you receive a damaged or defective item, please contact us immediately via WhatsApp. We will replace the item free of charge.</li>
            </ul>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-zinc-100">
            <div className="flex items-center gap-3 mb-4 text-[#C5A358]">
              <Shield size={20} />
              <h2 className="text-xl font-serif text-zinc-900">4. General Terms & Limitation of Liability</h2>
            </div>
            <ul className="space-y-4 text-sm text-zinc-600 leading-relaxed list-disc pl-5">
              <li><strong>Product Accuracy:</strong> We strive to display products as accurately as possible. However, due to screen settings, colors may vary slightly from the actual product.</li>
              <li><strong>Liability:</strong> Dhāra Collection is not liable for any indirect, incidental, or consequential damages arising from the use of our products or services.</li>
              <li><strong>Right to Modify:</strong> We reserve the right to modify these terms at any time. Changes will be effective upon posting on this page.</li>
            </ul>
          </div>

        </div>

        {/* Footer Note */}
        <div className="mt-12 text-center text-xs text-zinc-400 border-t border-zinc-200 pt-6">
          <p>For any questions regarding our policies, please contact us at <span className="text-[#C5A358] font-medium">hello@dharacollection.com</span> or via WhatsApp.</p>
        </div>
      </div>
    </div>
  );
}