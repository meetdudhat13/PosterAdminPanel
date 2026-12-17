import type { StudioRepository } from '../domain/StudioRepository.ts';
import type { ResourceName, StoredRecord, StudioSnapshot } from '../domain/resources.ts';
import type { TemplateService } from '../../template/application/TemplateService.ts';
import { templateRecordSchema } from '../../template/application/dto/template.dto.ts';
import type { ContentService } from '../../content/service/ContentService.ts';
import { AppError } from '../../../common/errors/AppError.ts';
import type { AssetService } from '../../asset/service/AssetService.ts';
import type { WeddingEventService } from '../../wedding-event/service/WeddingEventService.ts';
import type { CategoryService } from '../../category/service/CategoryService.ts';
import type { SettingsService } from '../../settings/service/SettingsService.ts';

export class StudioService {
  private readonly repository: StudioRepository;
  private readonly templates: TemplateService;
  private readonly contents: ContentService;
  private readonly assets: AssetService;
  private readonly weddingEvents: WeddingEventService;
  private readonly categories: CategoryService;
  private readonly settings: SettingsService;

  constructor(
    repository: StudioRepository,
    templates: TemplateService,
    contents: ContentService,
    assets: AssetService,
    weddingEvents: WeddingEventService,
    categories: CategoryService,
    settings: SettingsService
  ) {
    this.repository = repository;
    this.templates = templates;
    this.contents = contents;
    this.assets = assets;
    this.weddingEvents = weddingEvents;
    this.categories = categories;
    this.settings = settings;
  }

  async getSnapshot(): Promise<StudioSnapshot> {
    const [snapshot, templates, contents, assets, events, categories, settings] = await Promise.all([
      this.repository.getSnapshot(),
      this.templates.getAll(),
      this.contents.getAll(),
      this.assets.getAll(),
      this.weddingEvents.getAll(),
      this.categories.getAll(),
      this.settings.get(),
    ]);
    return { ...snapshot, templates, contents, assets, events, categories, settings: [settings] };
  }

  applyChanges(resource: ResourceName, upsert: StoredRecord[], deleteIds: string[]): Promise<void> {
    if (resource === 'templates') {
      return this.templates.applyChanges(
        upsert.map((record) => templateRecordSchema.parse(record)),
        deleteIds
      );
    }
    if (resource === 'contents') {
      throw new AppError('Use the Gujarati content endpoints to manage content records.', 400);
    }
    if (resource === 'assets') {
      throw new AppError('Use the asset endpoints to manage uploaded assets.', 400);
    }
    if (resource === 'events') {
      throw new AppError('Use the wedding event endpoints to manage event presets.', 400);
    }
    if (resource === 'categories') {
      throw new AppError('Use the category endpoints to manage template categories.', 400);
    }
    if (resource === 'settings') {
      throw new AppError('Use the settings endpoint to manage studio settings.', 400);
    }
    return this.repository.applyChanges(resource, upsert, deleteIds);
  }

  checkConnection(): Promise<void> {
    return this.repository.checkConnection();
  }

}
