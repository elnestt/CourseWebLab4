import { Outlet } from 'react-router';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import Header from './Header';
import Footer from './Footer';

export default function Layout() {
  return (
    <div className="relative flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 transition-colors duration-300 dark:bg-[#090b10] dark:text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-96 bg-gradient-to-b from-primary-500/10 via-indigo-500/5 to-transparent dark:from-primary-600/15 dark:via-indigo-900/10 dark:to-transparent"
      />
      <Header />
      <main className="container mx-auto flex-grow px-4 py-8 sm:py-10">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
