import type { Metadata } from 'next';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ShopifyProvider } from '../context/ShopifyProvider';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Social Media Content Engine | Shopify Marketing Automation',
  description: 'Automatically generate high-converting captions, brand image creatives, UGC video storyboards, and short-form reels for your Shopify products using state-of-the-art AI.',
  keywords: ['shopify automation', 'social media engine', 'ai marketing', 'copywriting generator', 'ad creatives design', 'e-commerce saas'],
  authors: [{ name: 'Antigravity AI' }],
};

// Inline script to set theme class before React hydrates (prevents FOUC)
const themeScript = `
  (function() {
    try {
      var theme = localStorage.getItem('theme');
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else if (!theme) {
        var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
          document.documentElement.classList.add('dark');
          document.documentElement.classList.remove('light');
        }
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased min-h-screen bg-background text-foreground transition-colors duration-200">
        <ShopifyProvider>
          <ThemeProvider>
            <AuthProvider>
              <ErrorBoundary>
                {children}
              </ErrorBoundary>
            </AuthProvider>
          </ThemeProvider>
        </ShopifyProvider>
      </body>
    </html>
  );
}

