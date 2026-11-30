import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'KalaVrinda — Sacred Mandala Art & Krishna Poshak',
  description:
    'Hand-dotted sacred geometry mandalas with metallic zari pigments, paired with cotton-lined silk and zardozi Krishna poshaks tailored from Size 0 to Size 6.',
  keywords: [
    'Mandala Art',
    'Krishna Poshak',
    'Laddu Gopal Dress',
    'Zardozi Poshak',
    'Sacred Geometry',
    'Vrindavan Atelier',
    'Jaipur Pichwai',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </head>
      <body className="font-sans antialiased text-ink bg-khadi selection:bg-mayur/15 selection:text-mayur min-h-screen">
        {children}
      </body>
    </html>
  );
}
