import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sprout, Award, Users, CheckCircle2 } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export const AboutFarmPage: React.FC = () => {
  const { settings } = useSettings();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            About Our Farm
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-stone-900 dark:text-white leading-tight">
            {settings.farmName} — Raising Healthy Poultry with Modern Biosecurity
          </h1>
          <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
            Built for both rural poultry entrepreneurs and urban families, our farm bridges
            traditional ethical husbandry with modern temperature-controlled brooding, clean water
            filtration, and transparent quality grading.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm"
            >
              Shop Farm Products
            </Link>
            <Link
              to="/advance-booking"
              className="px-5 py-3 rounded-xl border border-stone-200 dark:border-stone-700 font-semibold text-sm"
            >
              Pre-Book Upcoming Batches
            </Link>
          </div>
        </div>
        <div className="rounded-3xl overflow-hidden shadow-xl border border-stone-200 dark:border-stone-800">
          <img
            src="/images/about-farm.jpg"
            alt="GreenFeather Poultry Farm Facility"
            className="w-full h-80 sm:h-96 object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: ShieldCheck,
            title: 'Strict Biosecurity & Vaccination',
            desc: 'All chick batches undergo Marek’s & Ranikhet vaccination and hatchery screening prior to dispatch.',
          },
          {
            icon: Sprout,
            title: 'Clean Nutrition & Fresh Water',
            desc: 'Our birds are nourished with balanced maize-soy rations, probiotics, and zero growth hormones.',
          },
          {
            icon: Award,
            title: 'Transparent Quality Grades',
            desc: 'Every product offers clear quality variants so buyers can compare weight, grade, and price side by side.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3"
            >
              <Icon className="w-8 h-8 text-emerald-700 dark:text-emerald-400" />
              <h3 className="font-display font-bold text-lg">{item.title}</h3>
              <p className="text-sm text-stone-500 dark:text-stone-400">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl bg-emerald-950 text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Users className="w-4 h-4" />
            Our Promise to Farmers & Families
          </div>
          <h2 className="font-display font-bold text-3xl">From Hatchery to Kitchen Table</h2>
          <p className="text-sm text-emerald-100/90 leading-relaxed">
            Whether you are starting a 500-chick poultry shed or buying 2 trays of farm-fresh brown
            eggs for your household, you receive the same transparent weight, clean packaging, and
            honest farm-direct pricing.
          </p>
        </div>
        <ul className="space-y-3 text-sm text-emerald-100">
          {[
            'Dedicated climate-monitored brooders and ventilated barns',
            'Separate immediate stock and advance-booking batch planning',
            'Direct WhatsApp & phone support from our farm supervisor',
            'Flexible farm-gate pickup or doorstep delivery',
          ].map((pt) => (
            <li key={pt} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

