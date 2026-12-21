import React from 'react';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { MarketplaceProvider, useMarketplace } from './hooks/useMarketplace';
import { ActivityPage } from './pages/ActivityPage';
import { AddItemPage } from './pages/AddItemPage';
import { BuyerRegistrationPage } from './pages/BuyerRegistrationPage';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { SearchPartsPage } from './pages/SearchPartsPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { SellerRegistrationPage } from './pages/SellerRegistrationPage';
import { SellerResultsPage } from './pages/SellerResultsPage';

const AppShell: React.FC = () => {
  const { mode, page } = useMarketplace();

  const themeClass =
    mode === 'seller'
      ? 'w2b-theme-seller'
      : mode === 'buyer'
      ? 'w2b-theme-buyer'
      : 'w2b-theme-neutral';

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage />;
      case 'seller-register':
        return <SellerRegistrationPage />;
      case 'seller-dashboard':
      case 'seller-listings':
        return <SellerDashboardPage />;
      case 'add-item':
        return <AddItemPage />;
      case 'buyer-register':
        return <BuyerRegistrationPage />;
      case 'buyer-dashboard':
      case 'find-parts':
        return <SearchPartsPage />;
      case 'seller-results':
        return <SellerResultsPage />;
      case 'activity':
        return <ActivityPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${themeClass}`}>
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <MarketplaceProvider>
      <AppShell />
    </MarketplaceProvider>
  );
}
