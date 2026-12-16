import {
  LayoutDashboard,
  User,
  FileText,
  Shield,
  Users,
  FolderOpen,
  Activity,
  MessageCircle,
  Folder,
  FolderTree,
  List,
  ListTree,
  Users2,
  PenLine,
  Newspaper,
  PanelTop,
  Tags,
} from 'lucide-react';
import { NavGroup } from '.';

export const navGroups: NavGroup[] = [
  {
    items: [
      {
        icon: LayoutDashboard,
        label: 'Dashboard',
        path: '/dashboard',
      },
    ],
  },
  {
    title: 'Posts & Pages',
    items: [
      {
        icon: Newspaper,
        label: 'Posts',
        roles: ['superadmin', 'admin'],
        children: [
          {
            label: 'All Posts',
            path: '/posts',
            icon: List,
            roles: ['superadmin', 'admin'],
          },
          {
            label: 'Create Post',
            path: '/posts/create',
            icon: PenLine,
            roles: ['superadmin', 'admin'],
          },
        ],
      },
      {
        icon: PanelTop,
        label: 'Pages',
        roles: ['superadmin', 'admin'],
        children: [
          {
            label: 'All Pages',
            path: '/pages',
            icon: List,
            roles: ['superadmin', 'admin'],
          },
          {
            label: 'Create Page',
            path: '/pages/create',
            icon: PenLine,
            roles: ['superadmin', 'admin'],
          },
        ],
      },
      {
        icon: FolderTree,
        label: 'Categories',
        path: '/categories',
        roles: ['superadmin', 'admin'],
      },
      {
        icon: Tags,
        label: 'Tags',
        path: '/tags',
        roles: ['superadmin', 'admin'],
      },
    ],
  },
  {
    title: 'User Management',
    items: [
      {
        icon: Users,
        label: 'Users',
        roles: ['superadmin', 'admin'],
        children: [
          {
            label: 'All Users',
            path: '/users',
            icon: User,
            roles: ['superadmin', 'admin'],
          },
          {
            label: 'Roles & Permissions',
            path: '/roles',
            icon: Shield,
            roles: ['superadmin'],
          },
          {
            icon: Users2,
            label: 'Visitor',
            path: '/visitors',
            roles: ['superadmin'],
          },
        ],
      },
    ],
  },
  {
    title: 'Other',
    items: [
      {
        icon: MessageCircle,
        label: 'Comments',
        path: '/comments',
      },
      {
        icon: Folder,
        label: 'Media',
        path: '/media',
      },
    ],
  },
  {
    title: 'System',
    items: [
      {
        icon: ListTree,
        label: 'Menu',
        path: '/menus',
        roles: ['superadmin'],
      },
      {
        icon: Activity,
        label: 'Log Activity',
        path: '/log-activity',
        roles: ['superadmin'],
      },
      {
        icon: FolderOpen,
        label: 'Documentations',
        children: [
          {
            label: 'All Docs',
            path: '/documentations',
            icon: FileText,
          },
        ],
      },
    ],
  },
];