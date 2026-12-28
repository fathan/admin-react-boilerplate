import {
  LayoutDashboard,
  User,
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
  Tags,
  Store,
  ShoppingCart,
  ReceiptText,
} from 'lucide-react';
import { NavGroup } from '.';
import { documentationMenu } from './documentation.menu';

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
    title: 'Sales',
    items: [
      {
        icon: Store,
        label: 'Point of Sale',
        children: [
          {
            label: 'Kasir',
            path: '/pos/cashier',
            permission: 'pos.create',
            icon: ShoppingCart,
          },
          {
            label: 'Transaksi',
            path: '/pos/transactions',
            permission: 'pos.view',
            icon: ReceiptText,
          },
        ],
      },
    ],
  },
  {
    title: 'Posts & Pages',
    items: [
      {
        label: 'Posts',
        path: '/posts',
        permission: 'posts.view',
        icon: List,
      },
      {
        label: 'Pages',
        path: '/pages',
        permission: 'pages.view',
        icon: List,
      },
      {
        icon: FolderTree,
        label: 'Categories',
        path: '/categories',
        permission: 'categories.view',
      },
      {
        icon: Tags,
        label: 'Tags',
        path: '/tags',
        permission: 'tags.view',
      },
    ],
  },
  {
    title: 'User Management',
    items: [
      {
        icon: Users,
        label: 'Users',
        children: [
          {
            label: 'All Users',
            path: '/users',
            permission: 'users.view',
            icon: User,
          },
          {
            label: 'Roles & Permissions',
            path: '/roles',
            permission: 'roles.view',
            icon: Shield,
          },
          {
            icon: Users2,
            label: 'Visitor',
            path: '/visitors',
            permission: 'visitors.view',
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
        permission: 'comments.view',
      },
      {
        icon: Folder,
        label: 'Media',
        path: '/media',
        permission: 'media.view',
      },
      // make:module menambahkan menu di atas baris ini
    ],
  },
  {
    title: 'System',
    items: [
      {
        icon: ListTree,
        label: 'Menu',
        path: '/menus',
        permission: 'menus.view',
      },
      {
        icon: Activity,
        label: 'Log Activity',
        path: '/log-activity',
        permission: 'log-activity.view',
      },
      {
        icon: FolderOpen,
        label: 'Documentations',
        children: documentationMenu,
      },
    ],
  },
];