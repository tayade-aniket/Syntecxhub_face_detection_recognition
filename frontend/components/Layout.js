import Link from 'next/link';

export default function Layout({ children }) {
  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <nav className="flex justify-between items-center mb-12 glass p-4">
        <Link href="/" className="text-2xl title-gradient">FaceID</Link>
        <div className="space-x-4">
          <Link href="/" className="text-gray-300 hover:text-white transition-colors">Home</Link>
          <Link href="/register" className="text-gray-300 hover:text-white transition-colors">Register</Link>
        </div>
      </nav>
      <main>
        {children}
      </main>
      <footer className="mt-20 text-center text-gray-500 text-sm">
        &copy; 2026 FaceID System. All rights reserved.
      </footer>
    </div>
  );
}
