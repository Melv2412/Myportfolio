import type { Metadata } from 'next';
import './admin.css';

export const metadata: Metadata = {
  title: 'Admin du portfolio',
  robots: { index: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin">{children}</div>;
}
