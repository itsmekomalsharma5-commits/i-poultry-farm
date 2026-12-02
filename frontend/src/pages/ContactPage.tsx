import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { settingsApi } from '../api/settingsApi';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export const ContactPage: React.FC = () => {
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'Product / Order Enquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await settingsApi.submitContact(form);
      showToast('Inquiry submitted! We will get back to you soon.', 'success');
      setForm({ name: '', phone: '', email: '', subject: 'Product / Order Enquiry', message: '' });
    } catch (err: any) {
      showToast(err.message || 'Could not submit inquiry', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-stone-900 dark:text-white">
          Contact {settings.farmName}
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Have questions about chick batches, wholesale egg trays, feed delivery, or farm visits?
          Send us a message or chat instantly on WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 sm:p-8 space-y-5">
            <h2 className="font-display font-bold text-xl">Farm Contact Details</h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Phone</p>
                  <p className="text-stone-500">{settings.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Email</p>
                  <p className="text-stone-500">{settings.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Farm Address</p>
                  <p className="text-stone-500">{settings.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Visiting & Pickup Hours</p>
                  <p className="text-stone-500">{settings.businessHours}</p>
                </div>
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                `Hello ${settings.farmName}, I would like to place an enquiry.`
              )}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Message Farm on WhatsApp
            </a>
          </div>

          {/* Google Maps Placeholder / Embed */}
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-4 overflow-hidden">
            {settings.googleMapsEmbedUrl ? (
              <iframe
                src={settings.googleMapsEmbedUrl}
                title="Farm Location Map"
                className="w-full h-64 rounded-2xl border-0"
                loading="lazy"
              />
            ) : (
              <div className="h-64 rounded-2xl bg-emerald-50 dark:bg-stone-800 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <MapPin className="w-9 h-9 text-emerald-700 dark:text-emerald-400" />
                <div>
                  <p className="font-display font-bold text-stone-900 dark:text-white">
                    {settings.farmName} Location
                  </p>
                  <p className="text-xs text-stone-500 mt-1 max-w-sm">{settings.address}</p>
                </div>
                <a
                  href={settings.googleMapsLink || 'https://maps.google.com'}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                >
                  Open in Google Maps
                </a>
              </div>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 sm:p-8 space-y-4 h-fit"
        >
          <h2 className="font-display font-bold text-xl">Send Us a Message</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Your Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
            <input
              required
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
            />
          </div>
          <input
            type="email"
            placeholder="Email Address (Optional)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
          />
          <input
            required
            placeholder="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
          />
          <textarea
            required
            rows={5}
            placeholder="Write your order enquiry, bulk pricing question, or farm visit request..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
};

