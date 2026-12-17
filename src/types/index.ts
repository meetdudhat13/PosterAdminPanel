export type RouteId =
  | 'dashboard'
  | 'templates'
  | 'my-designs'
  | 'builder'
  | 'pdf-import'
  | 'extraction-history'
  | 'assets'
  | 'fonts'
  | 'content-library'
  | 'events'
  | 'categories'
  | 'users'
  | 'analytics'
  | 'settings';

export type TemplateStatus = 'Draft' | 'Published' | 'Archived';
export type TemplateTier = 'Free' | 'Premium';
export type TemplateStyle = 'Traditional' | 'Royal Heritage' | 'Minimalist' | 'Floral' | 'Modern Gujarati';
export type TemplateLanguage = 'Gujarati' | 'Gujarati + English' | 'English';

export type ElementType =
  | 'text'
  | 'image'
  | 'shape'
  | 'divider'
  | 'qr'
  | 'illustration'
  | 'event-list'
  | 'photo-frame'
  | 'location';

export type ArtworkKey =
  | 'ganesh-traditional'
  | 'ganesh-minimal'
  | 'border-mandala'
  | 'border-arch'
  | 'floral-toran'
  | 'floral-corner'
  | 'kalash-motif'
  | 'mandap-illustration'
  | 'swastik-om'
  | 'divider-ornate'
  | 'couple-silhouette';

export type ExtractionMethod = 'direct' | 'ocr' | 'ai-segment' | 'manual';

export interface CanvasElement {
  id: string;
  name: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  groupId?: string;
  // Text properties
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
  // Shape properties
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  borderRadius?: number;
  shapeKind?: 'rect' | 'circle' | 'arch' | 'pill';
  // Image / Illustration properties
  artworkKey?: ArtworkKey;
  imageUrl?: string;
  objectFit?: 'contain' | 'cover' | 'fill';
  tintColor?: string;
  // Special properties
  meta?: {
    venueName?: string;
    venueAddress?: string;
    qrLabel?: string;
    events?: Array<{ title: string; date: string; time: string }>;
  };
  // Extraction provenance
  extractionSource?: ExtractionMethod;
  confidence?: number;
}

export interface TemplatePage {
  id: string;
  name: string;
  width: number;
  height: number;
  backgroundColor: string;
  backgroundPattern?: 'none' | 'silk' | 'parchment' | 'mandala-watermark';
  backgroundImageUrl?: string;
  elements: CanvasElement[];
}

export interface KankotriTemplate {
  id: string;
  name: string;
  category: string;
  style: TemplateStyle;
  language: TemplateLanguage;
  status: TemplateStatus;
  tier: TemplateTier;
  updatedAt: string;
  createdAt: string;
  usageCount: number;
  author: string;
  sourceType: 'Scratch' | 'PDF Import';
  pages: TemplatePage[];
  tags: string[];
}

export type ExtractionTaskStatus = 'Pending' | 'Processing' | 'Completed' | 'Needs Review' | 'Failed';

export interface ExtractionStepItem {
  id: string;
  label: string;
  detail: string;
  status: ExtractionTaskStatus;
  progress: number;
  durationMs?: number;
}

export type ExtractedCategory =
  | 'text'
  | 'images'
  | 'vectors'
  | 'backgrounds'
  | 'decorations'
  | 'unknown';

export interface ExtractedElement {
  id: string;
  pageNumber: number;
  name: string;
  category: ExtractedCategory;
  targetType: ElementType;
  method: ExtractionMethod;
  confidence: number;
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  artworkKey?: ArtworkKey;
  fill?: string;
  stroke?: string;
  isBackground?: boolean;
  groupId?: string;
  needsReview?: boolean;
  notes?: string;
}

export interface PdfExtractionRecord {
  id: string;
  fileName: string;
  fileSize: string;
  pageCount: number;
  uploadedAt: string;
  status: 'Completed' | 'Needs Review' | 'Reconstructed';
  extractedCount: number;
  ocrCount: number;
  unknownCount: number;
  reconstructedTemplateId?: string;
}

export type AssetCategory =
  | 'Backgrounds'
  | 'Borders'
  | 'Ganesh Illustrations'
  | 'Religious Symbols'
  | 'Floral Decorations'
  | 'Mandap Illustrations'
  | 'Patterns'
  | 'Photo Frames'
  | 'Stickers'
  | 'Icons';

export interface AssetItem {
  id: string;
  name: string;
  category: AssetCategory;
  style: string;
  colorTag: string;
  fileType: 'SVG' | 'PNG' | 'WEBP' | 'JPEG';
  dimensions: string;
  fileSize: string;
  uploadedAt: string;
  artworkKey?: ArtworkKey;
  previewBg: string;
  previewAccent: string;
  tags: string[];
  fileUrl?: string;
  mimeType?: string;
  isActive?: boolean;
}

export interface FontItem {
  id: string;
  name: string;
  familyCss: string;
  languages: ('Gujarati' | 'English')[];
  format: 'TTF' | 'OTF' | 'WOFF' | 'WOFF2';
  fileSize: string;
  weights: string[];
  status: 'Active' | 'Disabled';
  templatesUsing: number;
  isSystem?: boolean;
  fileUrl?: string;
  cssFamily?: string;
}

export type ContentCategory =
  | 'Ganesh Vandana'
  | 'Wedding Invitation'
  | 'Family Invitation'
  | 'Wedding Blessings'
  | 'Tahuko'
  | 'Closing Messages'
  | 'Event Names'
  | 'Reception Messages';

export interface GujaratiContentItem {
  id: string;
  title: string;
  gujaratiText: string;
  transliteration: string;
  englishTranslation: string;
  category: ContentCategory;
  writingStyle: 'Traditional' | 'Poetic' | 'Formal' | 'Modern';
  tags: string[];
  usageCount: number;
}

export interface WeddingEventItem {
  id: string;
  nameGu: string;
  nameEn: string;
  defaultTime: string;
  description: string;
  iconKey: ArtworkKey;
  order: number;
  isActive: boolean;
}

export interface CategoryItem {
  id: string;
  name: string;
  nameGu: string;
  templateCount: number;
  description: string;
  featured: boolean;
}

export interface TeamUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Senior Designer' | 'Content Editor' | 'Reviewer';
  status: 'Active' | 'Invited';
  lastActive: string;
  templatesCreated: number;
}

export interface ActivityLogItem {
  id: string;
  action: 'Template Created' | 'Template Published' | 'Asset Uploaded' | 'Template Updated' | 'PDF Imported';
  target: string;
  actor: string;
  timestamp: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
