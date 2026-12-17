import React from 'react';
import { ToastContainer } from '../components/common/ToastContainer';
import { FontFaceStyles } from '../components/common/FontFaceStyles';
import { AppSidebar } from '../components/layout/AppSidebar';
import { Topbar } from '../components/layout/Topbar';
import { AssetLibraryScreen } from '../features/assets/AssetLibraryScreen';
import { GujaratiContentScreen } from '../features/content-library/GujaratiContentScreen';
import { DashboardScreen } from '../features/dashboard/DashboardScreen';
import { CategoriesScreen } from '../features/categories/CategoriesScreen';
import { WeddingEventsScreen } from '../features/wedding-events/WeddingEventsScreen';
import { FontLibraryScreen } from '../features/fonts/FontLibraryScreen';
import { ExtractionHistoryScreen } from '../features/pdf-import/ExtractionHistoryScreen';
import { PdfImportScreen } from '../features/pdf-import/PdfImportScreen';
import { AnalyticsScreen } from '../features/analytics/AnalyticsScreen';
import { SettingsScreen } from '../features/settings/SettingsScreen';
import { UsersScreen } from '../features/users/UsersScreen';
import { TemplateBuilderScreen } from '../features/template-builder/TemplateBuilderScreen';
import { CreateTemplateModal } from '../features/templates/CreateTemplateModal';
import { TemplatePreviewModal } from '../features/templates/TemplatePreviewModal';
import { TemplatesScreen } from '../features/templates/TemplatesScreen';
import {
  useAnalyticsScreen,
  useAppShell,
  useAssetLibraryScreen,
  useBreadcrumbs,
  useBuilderBottomBar,
  useBuilderLeftPanel,
  useBuilderRightPanel,
  useCategoriesScreen,
  useContentLibraryScreen,
  useCreateTemplateModal,
  useDashboard,
  useExtractionHistoryScreen,
  useFontFaceStyles,
  useFontLibraryScreen,
  usePdfImportScreen,
  useSettingsScreen,
  useSidebar,
  useTemplateBuilderScreen,
  useTemplatePreviewModal,
  useTemplatesScreen,
  useToastContainer,
  useTopbar,
  useUsersScreen,
  useWeddingEventsScreen,
} from '../hooks/useStudioScreens';

export const AppShell: React.FC = () => {
  const { route } = useAppShell();
  const sidebarProps = useSidebar();
  const topbarProps = useTopbar();
  const breadcrumbsProps = useBreadcrumbs();
  const dashboardProps = useDashboard();
  const templatesProps = useTemplatesScreen();
  const builderProps = useTemplateBuilderScreen();
  const builderLeftPanelProps = useBuilderLeftPanel();
  const builderBottomBarProps = useBuilderBottomBar();
  const builderRightPanelProps = useBuilderRightPanel();
  const pdfImportProps = usePdfImportScreen();
  const extractionHistoryProps = useExtractionHistoryScreen();
  const assetLibraryProps = useAssetLibraryScreen();
  const fontLibraryProps = useFontLibraryScreen();
  const contentLibraryProps = useContentLibraryScreen();
  const weddingEventsProps = useWeddingEventsScreen();
  const categoriesProps = useCategoriesScreen();
  const usersProps = useUsersScreen();
  const analyticsProps = useAnalyticsScreen();
  const settingsProps = useSettingsScreen();
  const createTemplateModalProps = useCreateTemplateModal();
  const templatePreviewModalProps = useTemplatePreviewModal();
  const toastContainerProps = useToastContainer();
  const fontFaceStylesProps = useFontFaceStyles();

  const renderRoute = () => {
    switch (route) {
      case 'dashboard':
        return <DashboardScreen {...dashboardProps} />;
      case 'templates':
        return <TemplatesScreen {...templatesProps} />;
      case 'my-designs':
        return <TemplatesScreen {...templatesProps} onlyMine />;
      case 'builder':
        return (
          <TemplateBuilderScreen
            {...builderProps}
            leftPanelProps={builderLeftPanelProps}
            bottomBarProps={builderBottomBarProps}
            rightPanelProps={builderRightPanelProps}
          />
        );
      case 'pdf-import':
        return <PdfImportScreen {...pdfImportProps} />;
      case 'extraction-history':
        return <ExtractionHistoryScreen {...extractionHistoryProps} />;
      case 'assets':
        return <AssetLibraryScreen {...assetLibraryProps} />;
      case 'fonts':
        return <FontLibraryScreen {...fontLibraryProps} />;
      case 'content-library':
        return <GujaratiContentScreen {...contentLibraryProps} />;
      case 'events':
        return <WeddingEventsScreen {...weddingEventsProps} />;
      case 'categories':
        return <CategoriesScreen {...categoriesProps} />;
      case 'users':
        return <UsersScreen {...usersProps} />;
      case 'analytics':
        return <AnalyticsScreen {...analyticsProps} />;
      case 'settings':
        return <SettingsScreen {...settingsProps} />;
    }
  };

  const isBuilder = route === 'builder';

  return (
    <div className="min-h-screen flex bg-[#F7F6F3] text-[#252333]">
      <AppSidebar {...sidebarProps} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar {...topbarProps} breadcrumbsProps={breadcrumbsProps} />
        <main className={isBuilder ? 'flex-1 min-h-0' : 'flex-1 p-5 lg:p-6 max-w-[1600px] w-full mx-auto'}>
          {renderRoute()}
        </main>
      </div>

      <CreateTemplateModal {...createTemplateModalProps} />
      <TemplatePreviewModal {...templatePreviewModalProps} />
      <FontFaceStyles {...fontFaceStylesProps} />
      <ToastContainer {...toastContainerProps} />
    </div>
  );
};
