import type { RouteId } from '../types';

export interface RouteMeta {
  id: RouteId;
  label: string;
  section: 'Main' | 'Design Studio' | 'Resources' | 'Management';
  description: string;
}

export const ROUTE_META: Record<RouteId, RouteMeta> = {
  dashboard: {
    id: 'dashboard',
    label: 'Dashboard',
    section: 'Main',
    description: 'Overview of templates, wedding events, and asset performance.',
  },
  templates: {
    id: 'templates',
    label: 'Templates',
    section: 'Main',
    description: 'Manage, create and publish Gujarati wedding invitation templates.',
  },
  'my-designs': {
    id: 'my-designs',
    label: 'My Designs',
    section: 'Main',
    description: 'Templates authored or recently edited by you.',
  },
  builder: {
    id: 'builder',
    label: 'Template Builder',
    section: 'Design Studio',
    description: 'Visual multi-page Kankotri design workspace.',
  },
  assets: {
    id: 'assets',
    label: 'Asset Library',
    section: 'Resources',
    description: 'Curated borders, Ganesh illustrations, torans, mandaps, and textures.',
  },
  fonts: {
    id: 'fonts',
    label: 'Font Library',
    section: 'Resources',
    description: 'Manage Gujarati Unicode and English display fonts with live preview.',
  },
  'content-library': {
    id: 'content-library',
    label: 'Gujarati Content Library',
    section: 'Resources',
    description: 'Reusable Ganesh Vandana, Tahuko verses, and wedding invitation copy.',
  },
  events: {
    id: 'events',
    label: 'Wedding Events',
    section: 'Resources',
    description: 'Standard Gujarati wedding ceremony presets for event blocks.',
  },
  categories: {
    id: 'categories',
    label: 'Categories',
    section: 'Resources',
    description: 'Organize template collections published to the Android app.',
  },
  users: {
    id: 'users',
    label: 'Users',
    section: 'Management',
    description: 'Design team roles, permissions, and contributor activity.',
  },
  analytics: {
    id: 'analytics',
    label: 'Analytics',
    section: 'Management',
    description: 'Template adoption, usage stats, and category performance trends.',
  },
  settings: {
    id: 'settings',
    label: 'Settings',
    section: 'Management',
    description: 'Export defaults, Android sync target, and OCR pipeline preferences.',
  },
};
