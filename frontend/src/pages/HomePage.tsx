import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  ShieldCheck,
  Sparkles,
  Truck,
  HeartPulse,
  Award,
  Star,
  Phone,
  MapPin,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react';
import { productApi } from '../api/productApi';
import { settingsApi } from '../api/settingsApi';
import type { Product } from '../types';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { ProductCard } from '../components/products/ProductCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const CATEGORIES = [
  {
    slug: 'chicks',
    title: 'Healthy Chicks',
    desc: 'Vaccinated day-old & brooded broiler, layer, and heritage Kadaknath chicks.',
    image: '/images/chicks.jpg',
    to: '/chicks',
    tag: 'Hatchery Certified',
  },
  {
    slug: 'chicken',
    title: 'Live & Country Chicken',
    desc: 'Antibiotic-residue-free broilers and pasture-raised desi birds with verified weight.',
    image: '/images/live-chicken.jpg',
    to: '/chicken',
    tag: 'Farm Fresh',
  },
  {
    slug: 'eggs',
    title: 'Farm Fresh Eggs',
    desc: 'Golden-yolk brown & daily white table eggs available per egg or 30-egg tray.',
    image: '/images/fresh-eggs.jpg',
    to: '/eggs',
    tag: 'Collected Daily',
  },
  {
    slug: 'poultry-feed',
    title: 'Poultry Feed',
    desc: 'Starter crumble, grower/finisher pellets, and calcium-rich layer mash.',
    image: '/images/poultry-feed.jpg',
    to: '/poultry-feed',
    tag: 'Balanced Nutrition',
  },
];

const TESTIMONIALS = [
  {
    name: 'Suresh Kulkarni',
    role: 'Commercial Poultry Farmer',
    quote:
      'Their Grade A+ Cobb 430Y chicks arrived with full vaccination records and over 98% livability in the first three weeks.',
  },
  {
    name: 'Meera Nair',
    role: 'Home Kitchen & Bakery Owner',
    quote:
      'We pre-book 15 trays of brown country eggs every week. Always clean, uniform, and delivered right on schedule.',
  },
  {
    name: 'Imran Shaikh',
    role: 'Meat & Retail Partner',
    quote:
      'Transparent quality grading and exact live weights make comparing prices and ordering for weekend demand effortless.',
  },
];

export const HomePage: React.FC = () => {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [contactForm, setContactForm] = useState({ name: '', phone: '', message: '' });
  const [sending, setSending] = useState(false);

  const { settings } = useSettings();
  const { showToast } = useToast();

  useEffect(() => {
    productApi
      .getProducts({ featured: true })
      .then((res) => setFeatured(res.products.slice(0, 6)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleQuickContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await settingsApi.submitContact({
        name: contactForm.name,
        phone: contactForm.phone,
        subject: 'Homepage Quick Enquiry',
        message: contactForm.message,
      });
      showToast('Enquiry sent! Our farm manager will call you shortly.', 'success');
      setContactForm({ name: '', phone: '', message: '' });
    } catch (err: any) {
      showToast(err.message || 'Could not send enquiry', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-20 pb-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-emerald-950 text-white">
        <img
          src="/images/hero-farm.jpg"
          alt="Sunlit GreenFeather Poultry Farm"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-950/75 to-emerald-950/30" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-300 text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              Biosecure Farm-Direct Poultry Marketplace
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight">
              {settings.tagline}
            </h1>

            <p className="text-base sm:text-lg text-emerald-100/90 leading-relaxed max-w-xl">
              Order farm-fresh eggs, live broiler & desi chickens, vaccinated day-old chicks, and
              nutritious poultry feed directly from {settings.farmName} — or book upcoming batches
              in advance.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-sm sm:text-base shadow-lg transition-all hover:scale-[1.02]"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/advance-booking"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-semibold text-sm sm:text-base transition-all"
              >
                <CalendarClock className="w-4 h-4 text-amber-300" />
                Book in Advance
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/15 max-w-lg">
              <div>
                <p className="font-display font-bold text-2xl text-amber-300">100%</p>
                <p className="text-xs text-emerald-100/80">Biosecure & Vaccinated</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl text-amber-300">Daily</p>
                <p className="text-xs text-emerald-100/80">Fresh Egg Collection</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl text-amber-300">Multiple</p>
                <p className="text-xs text-emerald-100/80">Transparent Quality Grades</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              Farm Categories
            </span>
            <h2 className="font-display font-bold text-3xl text-stone-900 dark:text-white mt-1">
              Everything Your Kitchen or Poultry Farm Needs
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            Browse & Compare All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={cat.to}
              className="group relative rounded-3xl overflow-hidden bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs hover:shadow-xl transition-all duration-300"
            >
              <div className="h-48 overflow-hidden bg-stone-100">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 mb-2">
                  {cat.tag}
                </span>
                <h3 className="font-display font-bold text-lg text-stone-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                  {cat.title}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1.5 leading-relaxed">
                  {cat.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
              Farm Bestsellers
            </span>
            <h2 className="font-display font-bold text-3xl text-stone-900 dark:text-white mt-1">
              Featured Poultry Products
            </h2>
          </div>
          <Link
            to="/shop"
            className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-800 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
          >
            View All Products
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose Our Farm & Freshness Guarantee */}
      <section className="bg-emerald-900/5 dark:bg-stone-900/60 border-y border-emerald-900/10 dark:border-stone-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              Why Choose Our Farm
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-stone-900 dark:text-white">
              Freshness, Biosecurity & Honest Quality Grading
            </h2>
            <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
              Every chick, live bird, egg tray, and feed bag is traced to clean, temperature-managed
              farm houses with veterinary oversight. Compare grades transparently before you buy or
              pre-book.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Vet-Certified Biosecurity',
                  text: 'Routine vaccination logs & pathogen-free hatchery screening.',
                },
                {
                  icon: Award,
                  title: 'Multi-Grade Pricing',
                  text: 'Choose Grade A+, Organic, or Standard options to fit your budget.',
                },
                {
                  icon: CalendarClock,
                  title: 'Advance Batch Booking',
                  text: 'Reserve upcoming chick hatches or bulk trays weeks ahead.',
                },
                {
                  icon: Truck,
                  title: 'Safe Delivery & Farm Pickup',
                  text: 'Ventilated transport or convenient early-morning farm gate pickup.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800"
                  >
                    <Icon className="w-6 h-6 text-emerald-700 dark:text-emerald-400 mb-2" />
                    <h4 className="font-display font-bold text-sm text-stone-900 dark:text-white">
                      {item.title}
                    </h4>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quality Guarantee Card */}
          <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 text-white rounded-3xl p-8 sm:p-10 shadow-xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400 text-stone-950 text-xs font-bold">
              <HeartPulse className="w-4 h-4" />
              100% Freshness & Health Guarantee
            </div>
            <h3 className="font-display font-bold text-2xl sm:text-3xl">
              Direct from Our Barns — Never Cold-Stored for Weeks
            </h3>
            <ul className="space-y-3 text-sm text-emerald-100">
              {[
                'Eggs collected twice daily, candled, and packed in sanitized trays.',
                'Day-old chicks dispatched in climate-safe boxes with Marek’s & ND vaccination.',
                'Live chickens weighed honestly in front of customers at farm or delivery.',
                'Freshly milled poultry feed stored in dry, pest-free silos.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="px-5 py-2.5 rounded-xl bg-white text-emerald-950 font-semibold text-sm hover:bg-amber-300 transition-colors"
              >
                Explore Farm Standards
              </Link>
              <Link
                to="/advance-booking"
                className="px-5 py-2.5 rounded-xl border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-colors"
              >
                Reserve Future Stock
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            Customer Stories
          </span>
          <h2 className="font-display font-bold text-3xl text-stone-900 dark:text-white mt-1">
            Trusted by Farmers & Families
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4"
            >
              <div className="flex gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">“{t.quote}”</p>
              <div>
                <p className="font-display font-bold text-sm text-stone-900 dark:text-white">{t.name}</p>
                <p className="text-xs text-stone-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-10 shadow-sm">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              Visit or Reach Out
            </span>
            <h2 className="font-display font-bold text-3xl text-stone-900 dark:text-white">
              Need Bulk Rates or Farm Guidance?
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-300">
              Talk directly with our farm supervisor for chick batch scheduling, wholesale egg trays,
              or feed ration guidance.
            </p>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span className="font-medium">{settings.phone}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5" />
                <span>{settings.address}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Hello ${settings.farmName}, I have a question about your products.`
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Enquiry
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-sm font-semibold hover:bg-stone-50 dark:hover:bg-stone-800"
              >
                Full Contact & Map
              </Link>
            </div>
          </div>

          <form onSubmit={handleQuickContact} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Your Full Name"
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <input
                type="tel"
                required
                placeholder="Phone / WhatsApp Number"
                value={contactForm.phone}
                onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <textarea
              rows={3}
              required
              placeholder="Tell us what you need (e.g., 200 broiler chicks, 10 egg trays, feed bags)..."
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <button
              type="submit"
              disabled={sending}
              className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors disabled:opacity-50"
            >
              {sending ? 'Sending...' : 'Send Farm Enquiry'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

