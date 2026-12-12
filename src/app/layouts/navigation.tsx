import {
  Activity,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  FileText,
  FolderKanban,
  LayoutDashboard,
  MessagesSquare,
  ScrollText,
  Search,
  Settings2,
  ShieldAlert,
  SlidersHorizontal,
  Users,
  Sparkles,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { usePermissions, useWorkspacePermissions } from '@/features/auth/queries';
import { useCurrentWorkspace } from '@/features/workspaces/queries';
import { paths } from '@/shared/config/paths';
import {
  AdministrationPermissions,
  AssistantPermissions,
  AuditPermissions,
  CollectionPermissions,
  DocumentPermissions,
  ObligationPermissions,
  PlatformPermissions,
  ReviewPermissions,
  RiskPermissions,
  WorkspacePermissions,
} from '@/shared/domain/permissions';

export interface NavEntry {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
  /** Shown as a tab in the phone's bottom bar. */
  mobile?: boolean;
}

export interface NavSection {
  key: string;
  title?: string;
  items: NavEntry[];
}

const visibleOnly = (entries: (NavEntry & { visible: boolean })[]): NavEntry[] =>
  entries.filter((entry) => entry.visible).map(({ visible: _visible, ...entry }) => entry);

/**
 * The navigation the signed-in user may see, in display order: the selected workspace's pages by its role's
 * permissions, and platform administration for the host admin. Hiding an entry is only convenience: the API checks
 * every request. The sidebar, the mobile tab bar and the drawer all read this one definition.
 */
export function useNavigation(): NavSection[] {
  const { t } = useTranslation();
  const host = usePermissions();
  const workspace = useWorkspacePermissions();
  const { tenantId } = useCurrentWorkspace();
  const sections: NavSection[] = [];

  if (tenantId) {
    sections.push(
      {
        key: 'contracts',
        items: visibleOnly([
          {
            to: paths.home,
            label: t('nav.dashboard'),
            icon: <LayoutDashboard />,
            visible: workspace.has(WorkspacePermissions.Default),
            end: true,
            mobile: true,
          },
          {
            to: paths.documents,
            label: t('nav.documents'),
            icon: <FileText />,
            visible: workspace.has(DocumentPermissions.Default),
            mobile: true,
          },
          {
            to: paths.collections,
            label: t('nav.collections'),
            icon: <FolderKanban />,
            visible: workspace.has(CollectionPermissions.Default),
          },
          {
            to: paths.obligations,
            label: t('nav.obligations'),
            icon: <CalendarCheck />,
            visible: workspace.has(ObligationPermissions.Default),
            end: true,
          },
          {
            to: paths.search,
            label: t('nav.search'),
            icon: <Search />,
            visible: workspace.has(DocumentPermissions.Default),
            mobile: true,
          },
          {
            to: paths.assistant,
            label: t('nav.assistant'),
            icon: <MessagesSquare />,
            visible: workspace.has(AssistantPermissions.Default),
          },
        ]),
      },
      {
        key: 'review',
        title: t('nav.reviewGroup'),
        items: visibleOnly([
          {
            to: paths.findings,
            label: t('nav.findings'),
            icon: <ShieldAlert />,
            visible: workspace.has(RiskPermissions.Default),
            mobile: true,
          },
          {
            to: paths.suggestions,
            label: t('nav.suggestions'),
            icon: <Sparkles />,
            visible: workspace.has(ObligationPermissions.Review),
          },
          {
            to: paths.reviews,
            label: t('nav.reviews'),
            icon: <ClipboardCheck />,
            visible: workspace.has(ReviewPermissions.Default),
          },
          {
            to: paths.rules,
            label: t('nav.rules'),
            icon: <SlidersHorizontal />,
            visible: workspace.has(RiskPermissions.Default),
          },
        ]),
      },
      {
        key: 'workspace',
        title: t('nav.workspaceGroup'),
        items: visibleOnly([
          {
            to: paths.members,
            label: t('nav.members'),
            icon: <Users />,
            visible: workspace.has(WorkspacePermissions.Default),
          },
          {
            to: paths.settings,
            label: t('nav.settings'),
            icon: <Settings2 />,
            visible: workspace.has(WorkspacePermissions.Default),
          },
          {
            to: paths.audit,
            label: t('nav.audit'),
            icon: <ScrollText />,
            visible: workspace.has(AuditPermissions.Default),
          },
          {
            to: paths.administration,
            label: t('nav.administration'),
            icon: <Activity />,
            visible: workspace.has(AdministrationPermissions.Default),
          },
        ]),
      },
    );
  } else {
    sections.push({
      key: 'start',
      items: [{ to: paths.home, label: t('nav.workspaces'), icon: <Building2 />, end: true, mobile: true }],
    });
  }

  if (host.has(PlatformPermissions.Default)) {
    sections.push({
      key: 'platform',
      title: t('nav.platformGroup'),
      items: [
        { to: paths.platform, label: t('nav.platformWorkspaces'), icon: <Building2 />, end: true },
        { to: paths.platformUsers, label: t('nav.platformUsers'), icon: <Users /> },
        { to: paths.platformAudit, label: t('nav.platformAudit'), icon: <ScrollText /> },
      ],
    });
  }

  return sections.filter((section) => section.items.length > 0);
}
