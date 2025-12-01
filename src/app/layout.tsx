import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Week 13 - Secure Login System",
  description: "Demonstrating procedural, object-oriented, and functional programming paradigms in a secure authentication system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen" suppressHydrationWarning>
        <div className="container mx-auto px-4" suppressHydrationWarning>
          <header className="py-6 border-b border-teal-200 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <img 
                  src="/images/logo.png" 
                  alt="Menu Makers Logo" 
                  className="h-12 w-auto"
                />
                <div>
                  <h1 className="text-2xl font-bold brand-gradient-text">
                    Secure Login System
                  </h1>
                  <p className="text-sm text-gray-600">
                    Menu-Makers Security Platform
                  </p>
                </div>
              </div>
            </div>
          </header>
          <div suppressHydrationWarning>
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
