'use client';

import { Gem, Sparkles, Truck, ShieldCheck } from 'lucide-react';

export default function About() {
  return (
    <section id="about" className="py-24 px-4 sm:px-6 lg:px-16 bg-[#FDFBF7] relative overflow-hidden">
      {/* Background Aesthetic Elements */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#C5A358]/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#C5A358]/5 rounded-full blur-[100px] pointer-events-none -z-10"></div>

      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="text-center mb-16 md:mb-20 relative z-10">
          <span className="inline-block text-[#C5A358] font-bold tracking-[0.25em] text-xs uppercase mb-3">
            About Dhāra
          </span>
          <h2 className="text-4xl md:text-6xl font-normal text-zinc-900 font-serif tracking-wide">
            The Art of <span className="italic text-[#C5A358]">Elegance</span>
          </h2>
          <div className="w-12 h-[1px] bg-[#C5A358] mx-auto mt-6"></div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Narrative */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <h3 className="text-2xl md:text-3xl font-serif text-zinc-900 leading-tight">
              Where Tradition Meets Modern Luxury
            </h3>
            <p className="text-sm md:text-base text-zinc-600 leading-relaxed max-w-lg mx-auto lg:mx-0">
              At Dhāra, we curate handpicked sarees and jewelry that embody timeless grace. 
              Our commitment lies in bringing you the finest craftsmanship, whether for a grand 
              celebration or a cherished memory. We offer a seamless experience to rent or own 
              luxury, making elegance accessible and unforgettable.
            </p>
            <p className="text-sm md:text-base text-zinc-600 leading-relaxed max-w-lg mx-auto lg:mx-0">
              Every piece in our collection tells a story of heritage, woven with modern 
              aesthetics. From the intricate zari work of our silk sarees to the delicate 
              craftsmanship of our temple jewelry, we ensure authenticity and excellence.
            </p>
            
            {/* Signature Line */}
            <div className="pt-4">
              <p className="font-serif text-lg text-[#C5A358] italic">
                — Dhāra Collection
              </p>
            </div>
          </div>

          {/* Right Column: Stats & Features */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Feature Card 1 */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 rounded-full bg-[#C5A358]/10 flex items-center justify-center text-[#C5A358] mb-4">
                <Gem size={22} />
              </div>
              <h4 className="text-lg font-serif text-zinc-900">Handpicked Luxury</h4>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                Each saree and jewelry piece is meticulously selected for its quality and design.
              </p>
            </div>

            {/* Feature Card 2 */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 rounded-full bg-[#C5A358]/10 flex items-center justify-center text-[#C5A358] mb-4">
                <Sparkles size={22} />
              </div>
              <h4 className="text-lg font-serif text-zinc-900">Rent or Own</h4>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                Experience luxury your way. Rent for special occasions or purchase to cherish forever.
              </p>
            </div>

            {/* Feature Card 3 */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 rounded-full bg-[#C5A358]/10 flex items-center justify-center text-[#C5A358] mb-4">
                <ShieldCheck size={22} />
              </div>
              <h4 className="text-lg font-serif text-zinc-900">Authentic Craftsmanship</h4>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                Every piece is a testament to the skilled artisans who bring ancient traditions to life.
              </p>
            </div>

            {/* Feature Card 4 */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 rounded-full bg-[#C5A358]/10 flex items-center justify-center text-[#C5A358] mb-4">
                <Truck size={22} />
              </div>
              <h4 className="text-lg font-serif text-zinc-900">Hassle-Free Delivery</h4>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                Securely packaged and delivered to your doorstep with care and elegance.
              </p>
            </div>

          </div>
        </div>

        {/* Bottom Stats Bar (Optional Impact) */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 bg-white/60 border border-zinc-100/80 p-6 rounded-2xl shadow-sm backdrop-blur-sm">
          <div className="text-center">
            <p className="text-2xl font-serif text-[#C5A358]">500+</p>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">Handcrafted Pieces</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-serif text-[#C5A358]">100%</p>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">Authentic Quality</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-serif text-[#C5A358]">50+</p>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">Happy Clients</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-serif text-[#C5A358]">5</p>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">Years of Excellence</p>
          </div>
        </div>

      </div>
    </section>
  );
}