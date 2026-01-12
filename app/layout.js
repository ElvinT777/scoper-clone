import './globals.css';

export const metadata = {
  title: 'Scoper - Your Personal Strategist for Managing Change',
  description: 'AI-powered personal strategist that helps you navigate life changes, make better decisions, and achieve your goals with personalized guidance.',
  keywords: 'AI advisor, personal strategist, change management, life coaching, career guidance',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
