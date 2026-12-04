import AdminShell from '../../components/AdminShell';

export const metadata = {
  title: 'PINGWINS Admin Portal | admin.pingwins.io',
  description:
    'Authenticated administration workspace for PINGWINS users, NFC tags, fulfillment orders, and provenance records.',
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
