import { Outlet, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { useSocketConnection } from '@/hooks/useSocketConnection';
import { useSocketEvent } from '@/hooks/useSocketEvent';
import { useOnlineStore } from '@/stores/onlineStore';
import Header from './Header';
import Footer from './Footer';

export default function Layout() {
  useSocketConnection();
  const setOnlineUsers = useOnlineStore((state) => state.setOnlineUsers);
  const location = useLocation();

  useSocketEvent<number[]>('users:online', (ids) => setOnlineUsers(ids));

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8"
      >
        <Outlet />
      </motion.main>
      <Footer />
    </div>
  );
}