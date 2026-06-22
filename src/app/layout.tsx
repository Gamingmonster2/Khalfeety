import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'خلفيتي AI - إزالة خلفيات الصور بالكامل مجاناً وبسرعة فائقة',
  description: 'ممحاة الخلفية الذكية لإزالة خلفيات الصور بالكامل client-side داخل المتصفح بأمان وخصوصية تامة باستخدام نموذج RMBG-1.4 الذكي.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className="scroll-smooth">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-slate-950 text-slate-100 antialiased font-cairo min-h-screen selection:bg-emerald-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
