'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Package,
  ShoppingCart,
  Settings,
  UserCircle,
  LogOut,
  LayoutDashboard,
  Heart,
  Bike,
  History,
  Star,
  ShieldCheck,
  PackageCheck,
  BarChart2,
} from 'lucide-react';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge,
} from '@/components/ui/sidebar';
import { Logo } from './logo';
import { useAuth, useUser } from '@/firebase';
import { CartSheet } from '../cart-sheet';
import { useCart } from '@/context/cart-context';

const adminNavItems = [
    { href: '/dashboard/admin', label: 'User Approvals', icon: ShieldCheck },
    { href: '/dashboard/admin/products', label: 'Product Approvals', icon: PackageCheck },
    { href: '/dashboard/admin/analytics', label: 'Vendor Analytics', icon: BarChart2 },
]

const vendorNavItems = [
  { href: '/dashboard/vendor', label: 'Overview', icon: Home },
  { href: '/dashboard/vendor/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/dashboard/vendor/products', label: 'Products', icon: Package },
  { href: '/dashboard/vendor/reviews', label: 'Reviews', icon: Star },
];

const customerNavItems = [
    { href: '/dashboard/customer', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/customer/orders', label: 'My Orders', icon: ShoppingCart },
    { href: '/dashboard/customer/favorites', label: 'Favorites', icon: Heart },
];

const riderNavItems = [
    { href: '/dashboard/rider', label: 'Available Orders', icon: Bike },
    { href: '/dashboard/rider/deliveries', label: 'My Deliveries', icon: ShoppingCart },
    { href: '/dashboard/rider/history', label: 'History', icon: History },
];

const commonSettings = { href: '/dashboard/settings', label: 'Settings', icon: Settings };

// This new component encapsulates the cart logic, so the useCart() hook is only called when needed.
const CustomerCartMenuItem = () => {
    const { cart } = useCart();

    return (
        <SidebarMenuItem>
            <CartSheet>
                <SidebarMenuButton tooltip="View Cart">
                    <ShoppingCart />
                    <span>View Cart</span>
                    {cart.length > 0 && <SidebarMenuBadge>{cart.length}</SidebarMenuBadge>}
                </SidebarMenuButton>
            </CartSheet>
        </SidebarMenuItem>
    );
};


export function DashboardNav({ role }: { role: 'vendor' | 'customer' | 'rider' | 'admin' }) {
  const pathname = usePathname();
  const auth = useAuth();
  const { user } = useUser();
  // The useCart() hook is now inside CustomerCartMenuItem and only called for customers.

  let navItems = vendorNavItems;
  if (role === 'customer') navItems = customerNavItems;
  if (role === 'rider') navItems = riderNavItems;
  if (role === 'admin') navItems = adminNavItems;
  
  const dashboardHome = `/dashboard/${role}`;


  return (
    <>
      <div className="p-4 flex items-center justify-between group-data-[collapsible=icon]:justify-center">
         <Link href={dashboardHome} className="flex items-center gap-2 group-data-[collapsible=icon]:hidden">
           <Logo />
         </Link>
         <Link href={dashboardHome} className="hidden items-center gap-2 group-data-[collapsible=icon]:flex">
           <Logo iconOnly />
         </Link>
      </div>

      <SidebarMenu>
        {navItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <Link href={item.href}>
              <SidebarMenuButton
                isActive={pathname === item.href}
                tooltip={item.label}
              >
                <item.icon />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        ))}
         {role === 'customer' && (
            <CustomerCartMenuItem />
        )}
      </SidebarMenu>

      <div className="mt-auto">
        <SidebarMenu>
            <SidebarMenuItem>
                <Link href={commonSettings.href}>
                    <SidebarMenuButton
                        isActive={pathname === commonSettings.href}
                        tooltip={commonSettings.label}
                    >
                        <commonSettings.icon />
                        <span>{commonSettings.label}</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Profile"
            >
              <UserCircle />
              <span>{user?.email || 'User'}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
                tooltip="Log Out"
                onClick={() => auth.signOut()}
              >
                <LogOut />
                <span>Log Out</span>
              </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </div>
    </>
  );
}
