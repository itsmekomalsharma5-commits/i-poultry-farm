import React from 'react';
import { CatalogBrowser } from './ShopPage';

export const ChicksPage: React.FC = () => (
  <CatalogBrowser
    fixedCategory="chicks"
    title="Healthy Day-Old & Brooded Chicks"
    subtitle="Certified broiler, layer, and heritage Kadaknath chicks with complete hatchery vaccination details."
    bannerImage="/images/chicks.jpg"
    highlights={['Marek’s & Ranikhet Vaccinated', 'Weight Graded', 'Advance Batch Booking Available']}
  />
);

export const ChickenPage: React.FC = () => (
  <CatalogBrowser
    fixedCategory="chicken"
    title="Live Farm Broiler & Desi Chicken"
    subtitle="Healthy, antibiotic-residue-free live birds available per kg or per bird across multiple quality grades."
    bannerImage="/images/live-chicken.jpg"
    highlights={['Verified Live Weight', 'Heritage Free-Range Options', 'Farm Pickup or Live Delivery']}
  />
);

export const EggsPage: React.FC = () => (
  <CatalogBrowser
    fixedCategory="eggs"
    title="Farm-Fresh Brown & White Eggs"
    subtitle="Collected daily, candled, and graded by size. Order individual eggs or 30-egg sanitized trays."
    bannerImage="/images/fresh-eggs.jpg"
    highlights={['Collected Twice Daily', 'Price per Egg & per Tray', 'Golden-Yolk Country Eggs']}
  />
);

export const PoultryFeedPage: React.FC = () => (
  <CatalogBrowser
    fixedCategory="poultry-feed"
    title="Balanced Poultry Feed & Nutrition"
    subtitle="Scientifically formulated Starter, Grower, Finisher, and Layer rations in mash, crumble, and pellet forms."
    bannerImage="/images/poultry-feed.jpg"
    highlights={['25kg & 50kg Farm Sacks', 'Starter / Grower / Finisher / Layer', 'High FCR Formulas']}
  />
);

