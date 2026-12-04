import './globals.css';

export const metadata = {
  title: "PINGWINS — Proof It's Yours | Physical Asset & Art Provenance",
  description:
    'Scan BLE & NFC security stickers, verify artwork authenticity, issue digital ownership certificates, and track provenance across collectors and galleries.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-[#070604] text-[#F5EFE6] antialiased selection:bg-[#D4AF37]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
