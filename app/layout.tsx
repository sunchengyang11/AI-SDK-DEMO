import './globals.css';
export const metadata = {
  title: 'AI天気照会',
  description: 'シングルエージェント・マルチエージェント天気照会アプリケーション',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen">
        {children}
      </body>
    </html>
  )
}
