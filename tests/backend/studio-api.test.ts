import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { Router } from 'express';

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';
}
process.env.NODE_ENV = 'test';

const [
  { createApp },
  { createApiRoutes },
  { createStudioModule },
  { createFontModule },
  { createContentModule },
  { createAssetModule },
  { createWeddingEventModule },
  { createCategoryModule },
  { createSettingsModule },
] = await Promise.all([
  import('../../src/backend/app.ts'),
  import('../../src/backend/routes/index.ts'),
  import('../../src/backend/modules/studio/studio.module.ts'),
  import('../../src/backend/modules/font/font.module.ts'),
  import('../../src/backend/modules/content/content.module.ts'),
  import('../../src/backend/modules/asset/asset.module.ts'),
  import('../../src/backend/modules/wedding-event/wedding-event.module.ts'),
  import('../../src/backend/modules/category/category.module.ts'),
  import('../../src/backend/modules/settings/settings.module.ts'),
]);

test('Studio API preserves versioned and legacy contracts and validates updates', async (context) => {
  const statements: string[] = [];
  const templateStatuses: unknown[] = [];
  const weddingEvents: Array<Record<string, unknown>> = [];
  const categories: Array<Record<string, unknown>> = [];
  let categoryTemplateCount = 0;
  const settings = {
    id: 'default' as const,
    studio_name: 'Test Studio',
    default_page_width: 420,
    default_page_height: 594,
    export_dpi: '300' as const,
    ocr_engine: 'Gujarati Hybrid OCR v2' as const,
    android_release_channel: 'Production' as const,
    auto_save_drafts: false,
  };
  const query = async (statement: string, values: unknown[] = []) => {
    statements.push(statement);
    if (statement.startsWith('SELECT resource')) {
      return {
        rows: [],
      };
    }
    if (statement.includes('FROM app_settings')) return { rows: [{ ...settings }], rowCount: 1 };
    if (statement.startsWith('UPDATE app_settings')) {
      const fields = [
        'studio_name',
        'default_page_width',
        'default_page_height',
        'export_dpi',
        'ocr_engine',
        'android_release_channel',
        'auto_save_drafts',
      ];
      fields.forEach((field, index) => {
        if (values[index] !== null) settings[field] = values[index];
      });
      return { rows: [{ ...settings }], rowCount: 1 };
    }
    if (statement.startsWith('INSERT INTO wedding_event_presets')) {
      const event = {
        id: values[0],
        name_gu: values[1],
        name_en: values[2],
        default_time: values[3],
        description: values[4],
        icon_key: values[5],
        display_order: weddingEvents.length + 1,
        is_active: values[6],
      };
      weddingEvents.push(event);
      return { rows: [event], rowCount: 1 };
    }
    if (statement.startsWith('UPDATE wedding_event_presets')) {
      const event = weddingEvents.find((item) => item.id === values[0]);
      if (!event) return { rows: [], rowCount: 0 };
      const fields = ['name_gu', 'name_en', 'default_time', 'description', 'icon_key', 'is_active'];
      fields.forEach((field, index) => {
        if (values[index + 1] !== null) event[field] = values[index + 1];
      });
      return { rows: [event], rowCount: 1 };
    }
    if (statement.startsWith('DELETE FROM wedding_event_presets')) {
      const index = weddingEvents.findIndex((item) => item.id === values[0]);
      if (index < 0) return { rows: [], rowCount: 0 };
      weddingEvents.splice(index, 1);
      return { rows: [], rowCount: 1 };
    }
    if (statement.includes('FROM template_categories c')) {
      const categoryId = String(values[0] ?? '');
      const category = categories.find((item) => item.id === categoryId);
      if (statement.startsWith('DELETE FROM template_categories c')) {
        if (category) {
          if (categoryTemplateCount > 0) return { rows: [], rowCount: 0 };
          categories.splice(categories.indexOf(category), 1);
          return { rows: [{ id: categoryId }], rowCount: 1 };
        }
        return { rows: [], rowCount: 0 };
      }
      if (statement.includes('GROUP BY c.id') && values.length > 0) {
        return {
          rows: category
            ? [{ ...category, template_count: categoryTemplateCount }]
            : [],
          rowCount: category ? 1 : 0,
        };
      }
      return {
        rows: categories.map((item) => ({ ...item, template_count: categoryTemplateCount })),
        rowCount: categories.length,
      };
    }
    if (statement.includes('INSERT INTO template_categories (id, name, name_gu')) {
      const category = {
        id: values[0],
        name: values[1],
        name_gu: values[2],
        slug: values[3],
        description: values[4],
        is_featured: values[5],
      };
      categories.push(category);
      return { rows: [{ ...category, template_count: 0 }], rowCount: 1 };
    }
    if (statement.includes('UPDATE template_categories')) {
      const category = categories.find((item) => item.id === values[0]);
      if (!category) return { rows: [], rowCount: 0 };
      ['name', 'name_gu', 'description', 'is_featured'].forEach((field, index) => {
        if (values[index + 1] !== null) category[field] = values[index + 1];
      });
      return { rows: [{ ...category, template_count: 0 }], rowCount: 1 };
    }
    if (statement.includes('FROM wedding_event_presets')) {
      return { rows: [...weddingEvents], rowCount: weddingEvents.length };
    }
    if (statement.startsWith('INSERT INTO template_categories')) return { rows: [{ id: 'category-uuid' }] };
    if (statement.startsWith('INSERT INTO templates')) {
      templateStatuses.push(values[9]);
      return { rows: [{ id: 'template-uuid' }] };
    }
    if (statement.startsWith('INSERT INTO template_pages')) return { rows: [{ id: 'page-uuid' }] };
    if (statement.startsWith('INSERT INTO template_tags')) return { rows: [{ id: 'tag-uuid' }] };
    return { rows: [] };
  };
  const pool = {
    query,
    connect: async () => ({
      query,
      release: () => undefined,
    }),
  };
  const contents = createContentModule(pool as never);
  const assets = createAssetModule(pool as never);
  const weddingEventsModule = createWeddingEventModule(pool as never);
  const categoryModule = createCategoryModule(pool as never);
  const settingsModule = createSettingsModule(pool as never);
  const studio = createStudioModule(
    pool as never,
    contents.service,
    assets.service,
    weddingEventsModule.service,
    categoryModule.service,
    settingsModule.service
  );
  const font = createFontModule(pool as never);
  const server = createApp(
    createApiRoutes(
      studio.routes,
      font.routes,
      contents.routes,
      assets.routes,
      weddingEventsModule.routes,
      categoryModule.routes,
      settingsModule.routes
    )
  ).listen(0, '127.0.0.1');
  await once(server, 'listening');
  context.after(() => new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const versionedSnapshot = await fetch(`${baseUrl}/api/v1/studio`, {
    headers: { 'X-Request-Id': 'studio-api-test-01' },
  });
  assert.equal(versionedSnapshot.status, 200);
  assert.equal(versionedSnapshot.headers.get('x-request-id'), 'studio-api-test-01');
  assert.deepEqual((await versionedSnapshot.json()).settings[0], {
    id: 'default',
    studioName: 'Test Studio',
    defaultPageWidth: 420,
    defaultPageHeight: 594,
    exportDpi: '300',
    ocrEngine: 'Gujarati Hybrid OCR v2',
    androidReleaseChannel: 'Production',
    autoSaveDrafts: false,
  });

  const settingsResponse = await fetch(`${baseUrl}/api/v1/settings`);
  assert.equal(settingsResponse.status, 200);
  assert.equal((await settingsResponse.json()).data.defaultPageWidth, 420);

  const savedSettingsResponse = await fetch(`${baseUrl}/api/v1/settings`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      studioName: 'Poster Studio',
      defaultPageWidth: 500,
      autoSaveDrafts: true,
    }),
  });
  assert.equal(savedSettingsResponse.status, 200);
  const savedSettings = (await savedSettingsResponse.json()).data;
  assert.equal(savedSettings.studioName, 'Poster Studio');
  assert.equal(savedSettings.defaultPageWidth, 500);
  assert.equal(savedSettings.defaultPageHeight, 594);
  assert.equal(savedSettings.autoSaveDrafts, true);

  const invalidSettingsResponse = await fetch(`${baseUrl}/api/v1/settings`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ defaultPageWidth: 0 }),
  });
  assert.equal(invalidSettingsResponse.status, 400);

  const emptySettingsUpdate = await fetch(`${baseUrl}/api/v1/settings`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(emptySettingsUpdate.status, 400);

  const legacySnapshot = await fetch(`${baseUrl}/api/studio`);
  assert.equal(legacySnapshot.status, 200);

  const legacyHealth = await fetch(`${baseUrl}/api/health`);
  assert.equal(legacyHealth.status, 200);
  assert.deepEqual(await legacyHealth.json(), { status: 'ok', database: 'connected' });

  const createdEventResponse = await fetch(`${baseUrl}/api/v1/wedding-events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nameGu: 'મામેરું',
      nameEn: 'Mameru',
      defaultTime: '10:00 AM',
      description: 'Family ceremony',
      iconKey: 'kalash-motif',
      isActive: true,
    }),
  });
  assert.equal(createdEventResponse.status, 201);
  const createdEvent = (await createdEventResponse.json()).data;
  assert.equal(createdEvent.nameEn, 'Mameru');
  assert.equal(createdEvent.order, 1);
  assert.equal(
    statements.filter((statement) => /INSERT INTO studio_records|DELETE FROM studio_records/.test(statement))
      .length,
    0
  );
  assert.equal(statements.some((statement) => statement.includes("resource = 'categories'")), false);
  assert.match(
    statements.find((statement) => statement.startsWith('SELECT resource')) ?? '',
    /'events'/
  );

  const eventList = await fetch(`${baseUrl}/api/v1/wedding-events`);
  assert.equal((await eventList.json()).data.length, 1);

  const updatedEventResponse = await fetch(`${baseUrl}/api/v1/wedding-events/${createdEvent.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isActive: false, nameEn: 'Mameru Ceremony' }),
  });
  assert.equal(updatedEventResponse.status, 200);
  const updatedEvent = (await updatedEventResponse.json()).data;
  assert.equal(updatedEvent.isActive, false);
  assert.equal(updatedEvent.nameEn, 'Mameru Ceremony');

  const invalidEvent = await fetch(`${baseUrl}/api/v1/wedding-events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nameEn: '', nameGu: 'મામેરું', iconKey: 'invalid' }),
  });
  assert.equal(invalidEvent.status, 400);

  const genericEventWrite = await fetch(`${baseUrl}/api/v1/studio/events`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ upsert: [{ id: 'legacy' }], deleteIds: [] }),
  });
  assert.equal(genericEventWrite.status, 400);

  const deletedEvent = await fetch(`${baseUrl}/api/v1/wedding-events/${createdEvent.id}`, {
    method: 'DELETE',
  });
  assert.equal(deletedEvent.status, 204);
  const emptyEventList = await fetch(`${baseUrl}/api/v1/wedding-events`);
  assert.deepEqual((await emptyEventList.json()).data, []);

  const createdCategoryResponse = await fetch(`${baseUrl}/api/v1/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Engagement',
      nameGu: 'સગાઈ',
      description: 'Ring ceremony invitations',
      featured: true,
    }),
  });
  assert.equal(createdCategoryResponse.status, 201);
  const createdCategory = (await createdCategoryResponse.json()).data;
  assert.equal(createdCategory.nameGu, 'સગાઈ');
  assert.equal(createdCategory.featured, true);

  const categorySnapshot = await fetch(`${baseUrl}/api/v1/studio`);
  assert.equal((await categorySnapshot.json()).categories[0].id, createdCategory.id);

  const listedCategories = await fetch(`${baseUrl}/api/v1/categories`);
  assert.equal((await listedCategories.json()).data.length, 1);

  const updatedCategoryResponse = await fetch(`${baseUrl}/api/v1/categories/${createdCategory.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Engagement Ceremony', featured: false }),
  });
  assert.equal(updatedCategoryResponse.status, 200);
  const updatedCategory = (await updatedCategoryResponse.json()).data;
  assert.equal(updatedCategory.name, 'Engagement Ceremony');
  assert.equal(updatedCategory.featured, false);

  const invalidCategory = await fetch(`${baseUrl}/api/v1/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '' }),
  });
  assert.equal(invalidCategory.status, 400);

  const genericCategoryWrite = await fetch(`${baseUrl}/api/v1/studio/categories`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ upsert: [{ id: 'legacy' }], deleteIds: [] }),
  });
  assert.equal(genericCategoryWrite.status, 400);

  const genericSettingsWrite = await fetch(`${baseUrl}/api/v1/studio/settings`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ upsert: [{ id: 'default' }], deleteIds: [] }),
  });
  assert.equal(genericSettingsWrite.status, 400);

  categoryTemplateCount = 1;
  const protectedCategory = await fetch(`${baseUrl}/api/v1/categories/${createdCategory.id}`, {
    method: 'DELETE',
  });
  assert.equal(protectedCategory.status, 409);

  categoryTemplateCount = 0;
  const deletedCategory = await fetch(`${baseUrl}/api/v1/categories/${createdCategory.id}`, {
    method: 'DELETE',
  });
  assert.equal(deletedCategory.status, 204);
  const emptyCategoryList = await fetch(`${baseUrl}/api/v1/categories`);
  assert.deepEqual((await emptyCategoryList.json()).data, []);

  const invalidUpdate = await fetch(`${baseUrl}/api/v1/studio/templates`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      upsert: [{ id: 'duplicate' }, { id: 'duplicate' }],
      deleteIds: [],
    }),
  });
  assert.equal(invalidUpdate.status, 400);
  const errorBody = await invalidUpdate.json();
  assert.equal(errorBody.success, false);
  assert.equal(errorBody.errors[0].field, 'upsert.0.name');
  assert.equal(statements.some((statement) => statement === 'BEGIN'), false);

  const savedChanges = await fetch(`${baseUrl}/api/v1/studio/templates`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ upsert: [], deleteIds: [] }),
  });
  assert.equal(savedChanges.status, 204);
  assert.equal(statements.includes('BEGIN'), true);
  assert.equal(statements.includes('COMMIT'), true);

  const genericAssetWrite = await fetch(`${baseUrl}/api/v1/studio/assets`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ upsert: [{ id: 'legacy' }], deleteIds: [] }),
  });
  assert.equal(genericAssetWrite.status, 400);

  const template = {
    id: 'tpl-compatible-id',
    name: 'Gujarati Invitation',
    category: 'Wedding',
    style: 'Traditional',
    language: 'Gujarati + English',
    status: 'Draft',
    tier: 'Premium',
    updatedAt: '2026-12-12 10:00',
    createdAt: '2026-12-12',
    usageCount: 7,
    author: 'Designer',
    sourceType: 'PDF Import',
    tags: ['Gujarati'],
    pages: [
      {
        id: 'pg-compatible-id',
        name: 'Page 1',
        width: 420,
        height: 594,
        backgroundColor: '#FFFFFF',
        backgroundPattern: 'silk',
        elements: [
          {
            id: 'el-compatible-id',
            name: 'Invitation text',
            type: 'text',
            x: 10,
            y: 20,
            width: 120,
            height: 30,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            text: 'નિમંત્રણ',
          },
        ],
      },
    ],
  };
  const beginsBeforeDuplicateTemplates = statements.filter((statement) => statement === 'BEGIN').length;
  const templateStatementsStart = statements.length;
  const duplicateTemplates = await fetch(`${baseUrl}/api/v1/studio/templates`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ upsert: [template, template], deleteIds: [] }),
  });
  assert.equal(duplicateTemplates.status, 400);
  const duplicateBody = await duplicateTemplates.json();
  assert.equal(duplicateBody.errors[0].field, 'upsert.1.id');
  assert.equal(
    statements.filter((statement) => statement === 'BEGIN').length,
    beginsBeforeDuplicateTemplates
  );

  const templateUpdate = await fetch(`${baseUrl}/api/v1/studio/templates`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ upsert: [template], deleteIds: [] }),
  });
  assert.equal(templateUpdate.status, 204);
  assert.equal(statements.some((statement) => statement.includes('INSERT INTO template_elements')), true);
  assert.equal(statements.some((statement) => statement.includes('INSERT INTO template_versions')), true);
  assert.equal(templateStatuses[0], 'DRAFT');

  const publishTemplate = await fetch(`${baseUrl}/api/v1/studio/templates`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      upsert: [{ ...template, status: 'Published' }],
      deleteIds: [],
    }),
  });
  assert.equal(publishTemplate.status, 204);
  assert.equal(templateStatuses[1], 'PUBLISHED');

  const deleteTemplate = await fetch(`${baseUrl}/api/v1/studio/templates`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ upsert: [], deleteIds: [template.id] }),
  });
  assert.equal(deleteTemplate.status, 204);
  assert.equal(statements.some((statement) => statement.includes('DELETE FROM templates')), true);
  assert.equal(
    statements.slice(templateStatementsStart).some((statement) => statement.includes('studio_records')),
    false
  );

  const openApi = await fetch(`${baseUrl}/api/v1/openapi.json`);
  assert.equal(openApi.status, 200);
  assert.equal((await openApi.json()).openapi, '3.0.3');
});

test('normalized template reads reconstruct the existing frontend template contract', async () => {
  const { PostgresTemplateRepository } = await import(
    '../../src/backend/modules/template/infrastructure/PostgresTemplateRepository.ts'
  );
  const pool = {
    query: async (statement: string) => {
      if (statement.includes('FROM templates t')) {
        return {
          rows: [
            {
              id: 'template-uuid',
              legacy_id: 'tpl-legacy-id',
              category: 'Wedding',
              name: 'Gujarati Invitation',
              language_code: 'gu-en',
              status: 'PUBLISHED',
              is_premium: true,
              template_metadata: {
                style: 'Royal Heritage',
                language: 'Gujarati + English',
                usageCount: 9,
                author: 'Designer',
                sourceType: 'PDF Import',
                createdAt: '2026-12-01',
                updatedAt: '2026-12-02 12:00',
              },
              created_at: new Date('2026-12-01T00:00:00.000Z'),
              updated_at: new Date('2026-12-02T12:00:00.000Z'),
            },
          ],
        };
      }
      if (statement.includes('FROM template_pages')) {
        return {
          rows: [
            {
              id: 'page-uuid',
              template_id: 'template-uuid',
              legacy_id: 'pg-legacy-id',
              page_number: 1,
              name: 'Page 1',
              width: 420,
              height: 594,
              background_config: { backgroundColor: '#FFFDF7', backgroundPattern: 'silk' },
            },
          ],
        };
      }
      if (statement.includes('FROM template_tag_mappings')) {
        return { rows: [{ template_id: 'template-uuid', name: 'Gujarati' }] };
      }
      if (statement.includes('FROM template_elements')) {
        return {
          rows: [
            {
              id: 'element-uuid',
              page_id: 'page-uuid',
              legacy_id: 'el-legacy-id',
              element_type: 'TEXT',
              name: 'Invitation text',
              z_index: 0,
              is_visible: true,
              is_locked: false,
              element_config: {
                x: 10,
                y: 20,
                width: 120,
                height: 30,
                rotation: 0,
                opacity: 1,
                text: 'નિમંત્રણ',
              },
            },
          ],
        };
      }
      return { rows: [] };
    },
  };
  const repository = new PostgresTemplateRepository(pool as never);
  const [template] = await repository.getAll();

  assert.equal(template.id, 'tpl-legacy-id');
  assert.equal(template.status, 'Published');
  assert.equal(template.tier, 'Premium');
  assert.equal(template.style, 'Royal Heritage');
  assert.equal(template.language, 'Gujarati + English');
  assert.deepEqual(template.tags, ['Gujarati']);
  assert.equal(template.pages[0].id, 'pg-legacy-id');
  assert.equal(template.pages[0].backgroundPattern, 'silk');
  assert.equal(template.pages[0].elements[0].id, 'el-legacy-id');
  assert.equal(template.pages[0].elements[0].type, 'text');
  assert.equal(template.pages[0].elements[0].text, 'નિમંત્રણ');
});

test('normalized template reads recover missing element geometry instead of failing the snapshot', async () => {
  const { PostgresTemplateRepository } = await import(
    '../../src/backend/modules/template/infrastructure/PostgresTemplateRepository.ts'
  );
  const pool = {
    query: async (statement: string) => {
      if (statement.includes('FROM templates t')) {
        return {
          rows: [
            {
              id: 'template-uuid',
              legacy_id: 'tpl-legacy-id',
              category: 'Wedding',
              name: 'Gujarati Invitation',
              language_code: 'gu',
              status: 'DRAFT',
              is_premium: false,
              template_metadata: {},
              created_at: new Date('2026-12-01T00:00:00.000Z'),
              updated_at: new Date('2026-12-02T12:00:00.000Z'),
            },
          ],
        };
      }
      if (statement.includes('FROM template_pages')) {
        return {
          rows: [
            {
              id: 'page-uuid',
              template_id: 'template-uuid',
              legacy_id: 'pg-legacy-id',
              page_number: 1,
              name: 'Page 1',
              width: 420,
              height: 594,
              background_config: {},
            },
          ],
        };
      }
      if (statement.includes('FROM template_elements')) {
        return {
          rows: [
            {
              id: 'element-uuid',
              page_id: 'page-uuid',
              legacy_id: '70000000-0000-0000-0000-000000000007',
              element_type: 'TEXT',
              name: 'Incomplete text element',
              z_index: 0,
              is_visible: true,
              is_locked: false,
              element_config: { text: 'Invitation text' },
            },
          ],
        };
      }
      return { rows: [] };
    },
  };
  const repository = new PostgresTemplateRepository(pool as never);
  const [template] = await repository.getAll();
  const [element] = template.pages[0].elements;

  assert.equal(element.id, '70000000-0000-0000-0000-000000000007');
  assert.equal(element.text, 'Invitation text');
  assert.deepEqual(
    { x: element.x, y: element.y, width: element.width, height: element.height },
    { x: 0, y: 0, width: 120, height: 40 }
  );
});

test('font API uploads, lists, updates, serves, and deletes real font files', async (context) => {
  const storageDirectory = await mkdtemp(path.join(tmpdir(), 'poster-font-test-'));
  context.after(() => rm(storageDirectory, { recursive: true, force: true }));

  type StoredFont = {
    api_id: string;
    name: string;
    family: string;
    language_code: string;
    font_weight: number;
    format: 'TTF' | 'OTF' | 'WOFF' | 'WOFF2';
    storage_key: string | null;
    is_active: boolean;
    font_metadata: Record<string, unknown>;
    templates_using: number;
  };
  const fontRows = new Map<string, StoredFont>();
  const query = async (statement: string, values: unknown[] = []) => {
    if (statement.includes('SELECT COALESCE(f.legacy_id')) {
      return { rows: [...fontRows.values()] };
    }
    if (statement.startsWith('INSERT INTO fonts')) {
      const row: StoredFont = {
        api_id: String(values[0]),
        name: String(values[1]),
        family: String(values[2]),
        language_code: String(values[3]),
        font_weight: 400,
        format: values[5] as StoredFont['format'],
        storage_key: String(values[4]),
        is_active: true,
        font_metadata: JSON.parse(String(values[6])) as Record<string, unknown>,
        templates_using: 0,
      };
      fontRows.set(row.api_id, row);
      return { rows: [row] };
    }
    if (statement.startsWith('UPDATE fonts')) {
      const row = fontRows.get(String(values[0]));
      if (!row) return { rows: [] };
      if (typeof values[1] === 'string') {
        row.name = values[1];
        row.family = values[1];
      }
      if (typeof values[2] === 'boolean') row.is_active = values[2];
      return { rows: [row] };
    }
    if (statement.startsWith('DELETE FROM fonts')) {
      const row = fontRows.get(String(values[0]));
      if (!row) return { rows: [] };
      fontRows.delete(row.api_id);
      return { rows: [{ storage_key: row.storage_key }] };
    }
    if (statement.startsWith('SELECT storage_key, format FROM fonts')) {
      const row = fontRows.get(String(values[0]));
      return { rows: row ? [{ storage_key: row.storage_key, format: row.format }] : [] };
    }
    return { rows: [] };
  };
  const pool = {
    query,
    connect: async () => ({ query, release: () => undefined }),
  };

  const { createFontModule } = await import('../../src/backend/modules/font/font.module.ts');
  const fontModule = createFontModule(pool as never, storageDirectory);
  const server = createApp(createApiRoutes(Router(), fontModule.routes)).listen(0, '127.0.0.1');
  await once(server, 'listening');
  context.after(() => new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1/fonts`;

  const fontContent = new Uint8Array([0, 1, 0, 0, 0, 1, 0, 0]);
  const form = new FormData();
  form.append('name', 'Real Gujarati Font');
  form.append('languages', JSON.stringify(['Gujarati', 'English']));
  form.append('fontFile', new Blob([fontContent], { type: 'font/ttf' }), 'real-font.ttf');
  const createdResponse = await fetch(baseUrl, { method: 'POST', body: form });
  assert.equal(createdResponse.status, 201);
  const created = (await createdResponse.json()).data;
  assert.equal(created.name, 'Real Gujarati Font');
  assert.equal(created.format, 'TTF');
  assert.equal(created.fileSize, '1 KB');
  assert.equal(created.languages.length, 2);

  const listResponse = await fetch(baseUrl);
  assert.equal(listResponse.status, 200);
  assert.equal((await listResponse.json()).data[0].id, created.id);

  const updateResponse = await fetch(`${baseUrl}/${created.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Disabled' }),
  });

  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).data.status, 'Disabled');

  const fileResponse = await fetch(`http://127.0.0.1:${address.port}/api/v1${created.fileUrl}`);
  assert.equal(fileResponse.status, 200);
  assert.deepEqual(new Uint8Array(await fileResponse.arrayBuffer()), fontContent);

  const deleteResponse = await fetch(`${baseUrl}/${created.id}`, { method: 'DELETE' });
  assert.equal(deleteResponse.status, 204);
  assert.equal(fontRows.size, 0);
});

test('legacy Gujarati content migrates into dedicated storage without deleting source rows', async () => {
  const { createContentModule } = await import('../../src/backend/modules/content/content.module.ts');
  const statements: string[] = [];
  const content = {
    id: 'legacy-content-1',
    title: 'Legacy invitation',
    gujaratiText: 'લગ્ન પ્રસંગે પધારશો',
    transliteration: '',
    englishTranslation: '',
    category: 'Wedding Invitation',
    writingStyle: 'Traditional',
    tags: ['Wedding'],
    usageCount: 4,
  };
  const query = async (statement: string, values: unknown[] = []) => {
    statements.push(statement);
    if (statement.includes('FROM gujarati_content_data_migrations')) {
      return { rows: [], rowCount: 0 };
    }
    if (statement.includes("WHERE resource = 'contents'")) {
      return { rows: [{ id: content.id, payload: content }], rowCount: 1 };
    }
    if (statement.includes('INSERT INTO gujarati_contents')) {
      assert.equal(values[0], content.id);
      assert.equal(values[1], content.title);
      assert.equal(values[8], content.usageCount);
      return { rows: [], rowCount: 1 };
    }
    return { rows: [], rowCount: 1 };
  };
  const pool = {
    connect: async () => ({ query, release: () => undefined }),
  };
  const module = createContentModule(pool as never);
  await module.migrateLegacyContents();

  assert.equal(statements.includes('BEGIN'), true);
  assert.equal(statements.includes('COMMIT'), true);
  assert.equal(statements.some((statement) => statement.startsWith('DELETE FROM studio_records')), false);
  assert.equal(
    statements.some((statement) => statement.includes('INSERT INTO gujarati_content_data_migrations')),
    true
  );
});

test('Gujarati content API persists CRUD operations and validates input', async (context) => {
  const records = new Map<string, Record<string, unknown>>();
  const asRow = (id: string, value: Record<string, unknown>) => ({
    id,
    title: value.title,
    gujarati_text: value.gujaratiText,
    transliteration: value.transliteration,
    english_translation: value.englishTranslation,
    category: value.category,
    writing_style: value.writingStyle,
    tags: value.tags,
    usage_count: value.usageCount,
  });
  const query = async (statement: string, values: unknown[] = []) => {
    if (statement.trimStart().startsWith('SELECT') && statement.includes('FROM gujarati_contents')) {
      return { rows: [...records].map(([id, value]) => asRow(id, value)) };
    }
    if (statement.includes('INSERT INTO gujarati_contents')) {
      const [id, title, gujaratiText, transliteration, englishTranslation, category, writingStyle, tags, usageCount] = values;
      records.set(String(id), {
        id,
        title,
        gujaratiText,
        transliteration,
        englishTranslation,
        category,
        writingStyle,
        tags,
        usageCount,
      });
      return { rows: [], rowCount: 1 };
    }
    if (statement.includes('UPDATE gujarati_contents')) {
      const id = String(values[0]);
      const current = records.get(id);
      if (!current) return { rows: [], rowCount: 0 };
      const updated = {
        ...current,
        ...(values[1] !== null ? { title: values[1] } : {}),
        ...(values[2] !== null ? { gujaratiText: values[2] } : {}),
        ...(values[3] !== null ? { transliteration: values[3] } : {}),
        ...(values[4] !== null ? { englishTranslation: values[4] } : {}),
        ...(values[5] !== null ? { category: values[5] } : {}),
        ...(values[6] !== null ? { writingStyle: values[6] } : {}),
        ...(values[7] !== null ? { tags: values[7] } : {}),
      };
      records.set(id, updated);
      return { rows: [asRow(id, updated)], rowCount: 1 };
    }
    if (statement.includes('DELETE FROM gujarati_contents')) {
      return { rows: [], rowCount: records.delete(String(values[0])) ? 1 : 0 };
    }
    return { rows: [], rowCount: 0 };
  };
  const contentModule = createContentModule({ query } as never);
  const server = createApp(createApiRoutes(Router(), Router(), contentModule.routes)).listen(0, '127.0.0.1');
  await once(server, 'listening');
  context.after(() => new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const url = `http://127.0.0.1:${address.port}/api/v1/contents`;
  const input = {
    title: 'Ganesh Vandana',
    gujaratiText: 'શ્રી ગણેશાય નમઃ',
    transliteration: 'Shri Ganeshaya Namah',
    englishTranslation: 'Salutations to Lord Ganesha',
    category: 'Ganesh Vandana',
    writingStyle: 'Traditional',
    tags: ['Prayer', 'Opening'],
  };

  const invalid = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...input, title: '' }),
  });
  assert.equal(invalid.status, 400);
  assert.equal(records.size, 0);

  const createdResponse = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  assert.equal(createdResponse.status, 201);
  const created = (await createdResponse.json()).data as Record<string, unknown>;
  assert.equal(created.title, input.title);
  assert.equal(created.usageCount, 0);
  assert.equal(typeof created.id, 'string');

  const listed = await fetch(url);
  assert.equal((await listed.json()).data.length, 1);

  const updatedResponse = await fetch(`${url}/${created.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Updated Prayer', tags: ['Blessing'] }),
  });
  assert.equal(updatedResponse.status, 200);
  const updated = (await updatedResponse.json()).data as Record<string, unknown>;
  assert.equal(updated.title, 'Updated Prayer');
  assert.equal(updated.gujaratiText, input.gujaratiText);
  assert.deepEqual(updated.tags, ['Blessing']);

  const deleted = await fetch(`${url}/${created.id}`, { method: 'DELETE' });
  assert.equal(deleted.status, 204);
  assert.equal(records.size, 0);
  const missing = await fetch(`${url}/${created.id}`, { method: 'DELETE' });
  assert.equal(missing.status, 404);
});

test('Asset API uploads, lists, updates, replaces, serves, and deletes real files', async (context) => {
  const storageDirectory = await mkdtemp(path.join(tmpdir(), 'poster-assets-'));
  context.after(() => rm(storageDirectory, { recursive: true, force: true }));

  const rows = new Map<string, Record<string, unknown>>();
  const rowForResponse = (row: Record<string, unknown>) => ({
    ...row,
    file_size: String(row.file_size),
  });
  const query = async (statement: string, values: unknown[] = []) => {
    if (statement.includes('FROM assets') && statement.trimStart().startsWith('SELECT id::text')) {
      return { rows: [...rows.values()].map(rowForResponse) };
    }
    if (statement.includes('INSERT INTO assets')) {
      const metadata = JSON.parse(String(values[9])) as Record<string, unknown>;
      const row = {
        id: values[0],
        name: values[1],
        asset_type: values[2],
        storage_key: values[3],
        file_url: values[4],
        mime_type: values[5],
        width: values[6],
        height: values[7],
        file_size: values[8],
        metadata,
        is_active: true,
        created_at: new Date('2026-12-12T00:00:00.000Z'),
      };
      rows.set(String(row.id), row);
      return { rows: [rowForResponse(row)], rowCount: 1 };
    }
    if (statement.includes('UPDATE assets') && statement.includes('metadata = metadata || $4::jsonb')) {
      const row = rows.get(String(values[0]));
      if (!row) return { rows: [], rowCount: 0 };
      row.name = values[1] ?? row.name;
      row.asset_type = values[2] ?? row.asset_type;
      row.metadata = {
        ...(row.metadata as Record<string, unknown>),
        ...(JSON.parse(String(values[3])) as Record<string, unknown>),
      };
      return { rows: [rowForResponse(row)], rowCount: 1 };
    }
    if (statement.includes('UPDATE assets') && statement.includes('SET storage_key = $2')) {
      const row = rows.get(String(values[0]));
      if (!row) return { rows: [], rowCount: 0 };
      const previousStorageKey = row.storage_key;
      row.storage_key = values[1];
      row.file_url = values[2];
      row.mime_type = values[3];
      row.width = values[4];
      row.height = values[5];
      row.file_size = values[6];
      row.metadata = {
        ...(row.metadata as Record<string, unknown>),
        ...(JSON.parse(String(values[7])) as Record<string, unknown>),
      };
      return { rows: [{ storage_key: previousStorageKey }], rowCount: 1 };
    }
    if (statement.includes('SELECT storage_key, mime_type, name, metadata')) {
      const row = rows.get(String(values[0]));
      return {
        rows: row
          ? [{ storage_key: row.storage_key, mime_type: row.mime_type, name: row.name, metadata: row.metadata }]
          : [],
      };
    }
    if (statement.includes('DELETE FROM assets')) {
      const ids = values[0] as string[];
      if (ids.length !== rows.size) {
        const found = ids.filter((id) => rows.has(id));
        if (found.length !== ids.length) return { rows: [], rowCount: 0 };
      }
      const result = ids.flatMap((id) => {
        const row = rows.get(id);
        if (!row) return [];
        rows.delete(id);
        return [{ storage_key: row.storage_key }];
      });
      return { rows: result, rowCount: result.length };
    }
    return { rows: [], rowCount: 0 };
  };

  const { createAssetModule } = await import('../../src/backend/modules/asset/asset.module.ts');
  const assetModule = createAssetModule({ query } as never, storageDirectory);
  const server = createApp(createApiRoutes(Router(), Router(), Router(), assetModule.routes)).listen(0, '127.0.0.1');
  await once(server, 'listening');
  context.after(() => new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1/assets`;

  const pngBytes = new Uint8Array(24);
  pngBytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  new DataView(pngBytes.buffer).setUint32(16, 320, false);
  new DataView(pngBytes.buffer).setUint32(20, 240, false);
  const form = new FormData();
  form.append('name', 'Wedding Border');
  form.append('category', 'Borders');
  form.append('tags', JSON.stringify(['Wedding', 'Gold']));
  form.append('assetFile', new Blob([pngBytes], { type: 'image/png' }), 'border.png');
  const createdResponse = await fetch(baseUrl, { method: 'POST', body: form });
  assert.equal(createdResponse.status, 201);
  const created = (await createdResponse.json()).data;
  assert.equal(created.name, 'Wedding Border');
  assert.equal(created.fileType, 'PNG');
  assert.equal(created.dimensions, '320 × 240');
  assert.equal(rows.size, 1);
  assert.equal([...rows.values()][0].asset_type, 'FRAME');

  const listed = await fetch(baseUrl);
  assert.equal((await listed.json()).data[0].id, created.id);

  const updateResponse = await fetch(`${baseUrl}/${created.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Updated Border', tags: ['Updated'] }),
  });
  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).data.name, 'Updated Border');

  const webpBytes = new Uint8Array(30);
  webpBytes.set([...Buffer.from('RIFF')], 0);
  webpBytes.set([...Buffer.from('WEBPVP8X')], 8);
  webpBytes[24] = 19;
  webpBytes[27] = 29;
  const replaceForm = new FormData();
  replaceForm.append('assetFile', new Blob([webpBytes], { type: 'image/webp' }), 'replacement.webp');
  const replacedResponse = await fetch(`${baseUrl}/${created.id}/file`, {
    method: 'PUT',
    body: replaceForm,
  });
  assert.equal(replacedResponse.status, 200);
  const replaced = (await replacedResponse.json()).data;
  assert.equal(replaced.fileType, 'WEBP');
  assert.equal(replaced.dimensions, '20 × 30');

  const fileResponse = await fetch(`http://127.0.0.1:${address.port}/api/v1${replaced.fileUrl}`);
  assert.equal(fileResponse.status, 200);
  assert.deepEqual(new Uint8Array(await fileResponse.arrayBuffer()), webpBytes);

  const deleteResponse = await fetch(`${baseUrl}/${created.id}`, { method: 'DELETE' });
  assert.equal(deleteResponse.status, 204);
  assert.equal(rows.size, 0);

  const secondForm = new FormData();
  secondForm.append('name', 'Second asset');
  secondForm.append('category', 'Icons');
  secondForm.append('assetFile', new Blob([pngBytes], { type: 'image/png' }), 'icon.png');
  const secondResponse = await fetch(baseUrl, { method: 'POST', body: secondForm });
  assert.equal(secondResponse.status, 201);
  const second = (await secondResponse.json()).data;
  const bulkDelete = await fetch(baseUrl, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids: [second.id] }),
  });
  assert.equal(bulkDelete.status, 204);
  assert.equal(rows.size, 0);

});
