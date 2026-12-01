import {
  Home,
  Boxes,
  ShoppingBag,
  BarChart3,
  History,
  Settings,
  UserCheck,
  Cpu,
} from 'lucide-react';

export const NAVIGATION_ITEMS = [
  {
    title: 'Overview',
    path: '/',
    icon: Home,
    roles: ['ADMIN', 'CHEF'],
    badge: null,
  },
  {
    title: 'Chef Orders',
    path: '/chef/orders',
    icon: ShoppingBag,
    roles: ['ADMIN', 'CHEF'],
    badge: 'Live',
  },
  {
    title: 'Chef Stock',
    path: '/chef/stock',
    icon: Boxes,
    roles: ['ADMIN', 'CHEF'],
    badge: null,
  },
  {
    title: 'Attendance & NFC',
    path: '/admin/attendance',
    icon: UserCheck,
    roles: ['ADMIN', 'CHEF'],
    badge: null,
  },
  {
    title: 'Admin Analytics',
    path: '/admin/analytics',
    icon: BarChart3,
    roles: ['ADMIN'],
    badge: null,
  },
  {
    title: 'Audit Logs',
    path: '/admin/audit',
    icon: History,
    roles: ['ADMIN'],
    badge: null,
  },
  {
    title: 'Accounts & Hardware',
    path: '/admin/hardware',
    icon: Cpu,
    roles: ['ADMIN'],
    badge: null,
  },
  {
    title: 'Settings',
    path: '/settings',
    icon: Settings,
    roles: ['ADMIN', 'CHEF'],
    badge: null,
  },
];
