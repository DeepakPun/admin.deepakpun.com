import {
    LayoutDashboard,
    FileText,
    // Newspaper,
    // FolderGit2,
    // UserCheck,
    LucideIcon,
} from 'lucide-react';

export interface NavItem {
    label: string;
    href: string;
}

export interface SidebarItem extends NavItem {
    icon: LucideIcon;
}

export const NAVBAR_ITEMS: NavItem[] = [
    { label: 'Main Site', href: 'https://deepakpun.com' },
    { label: 'Tech Notes', href: 'https://notes.deepakpun.com' },
    { label: 'System Status', href: '/status' },
];

export const SIDEBAR_ITEMS: SidebarItem[] = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    { label: 'Notes', href: '/notes', icon: FileText },
    // { label: 'Posts', href: '/posts', icon: Newspaper },
    // { label: 'Projects', href: '/projects', icon: FolderGit2 },
    // { label: 'Resume', href: '/resume', icon: UserCheck },
];
