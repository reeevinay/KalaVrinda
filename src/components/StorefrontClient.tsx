'use client';

import React, { useState, useEffect } from 'react';
import { Product } from '@/db/types';
import { Header } from './Header';
import { AtelierPreloader } from './AtelierPreloader';
import { Hero } from './Hero';
import { AtelierPhilosophy } from './AtelierPhilosophy';
import { SignatureSpotlight } from './SignatureSpotlight';
import { CatalogGrid } from './CatalogGrid';
import { Footer } from './Footer';
import { MobileDock } from './MobileDock';
import { ProductDetailModal } from './ProductDetailModal';
import { CartDrawer, CartItemState } from './CartDrawer';
import { CommissionDrawer } from './CommissionDrawer';
import { InfoModal, InfoModalTopic } from './InfoModal';
import { Toast } from './Toast';

interface StorefrontClientProps {
  initialProducts: Product[];
}

const STORAGE_KEY = 'kalavrinda_state_v1';

export function StorefrontClient({ initialProducts }: StorefrontClientProps) {
  const [products] = useState<Product[]>(initialProducts);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [wishlist, setWishlist] = useState<string[]>(['mnd-01']);
  const [isWishlistActive, setIsWishlistActive] = useState<boolean>(false);

  // Cart state
  const [cart, setCart] = useState<CartItemState[]>([
    {
      uid: 'mnd-01-base',
      productId: 'mnd-01',
      title: 'Mayur-Chakra Sacred Dot Mandala',
      artType: 'mandala-peacock',
      optionSummary: '12x12" Birch Board',
      addonCodes: [],
      unitPrice: 1899,
      qty: 1,
    },
    {
      uid: 'psk-01-s2-pagdi',
      productId: 'psk-01',
      title: 'Vrindavan Morpankh Zardozi Poshak',
      artType: 'poshak-morpankh',
      optionSummary: 'Size 2 (6") · Pagdi',
      addonCodes: ['pagdi'],
      unitPrice: 1098,
      qty: 1,
    },
  ]);

  // Modal Dialog states
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [infoModalTopic, setInfoModalTopic] = useState<InfoModalTopic | null>(null);

  // Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  // Load persisted state from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed.cart)) setCart(parsed.cart);
        if (Array.isArray(parsed.wishlist)) setWishlist(parsed.wishlist);
      }
    } catch {
      // Fallback
    }
  }, []);

  // Save to localStorage when cart or wishlist changes
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cart, wishlist })
      );
    } catch {
      // Fallback
    }
  }, [cart, wishlist]);

  // Body scroll locking and Escape key handling for accessible dialogs
  useEffect(() => {
    const isAnyModalOpen =
      isProductModalOpen || isCartOpen || isCustomOpen || infoModalTopic !== null;

    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isProductModalOpen) setIsProductModalOpen(false);
        else if (isCustomOpen) setIsCustomOpen(false);
        else if (isCartOpen) setIsCartOpen(false);
        else if (infoModalTopic !== null) setInfoModalTopic(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isProductModalOpen, isCartOpen, isCustomOpen, infoModalTopic]);

  // Actions
  const handleToggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from saved items' : 'Saved to your altar list');
      return next;
    });
  };

  const handleOpenProduct = (productId: string) => {
    const p = products.find((prod) => prod.id === productId);
    if (p) {
      setSelectedProduct(p);
      setIsProductModalOpen(true);
    }
  };

  const handleQuickAdd = (product: Product) => {
    const defaultVariant = product.variants?.[0];
    const uid = `${product.id}-${defaultVariant?.id || 'base'}`;
    const unitPrice = product.base_price_inr + (defaultVariant?.price_delta_inr || 0);

    setCart((prev) => {
      const existing = prev.find((item) => item.uid === uid);
      if (existing) {
        return prev.map((item) =>
          item.uid === uid ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          uid,
          productId: product.id,
          variantId: defaultVariant?.id,
          title: product.title,
          artType: product.artwork_key,
          optionSummary: defaultVariant?.label || 'Standard Edition',
          addonCodes: [],
          unitPrice,
          qty: 1,
        },
      ];
    });

    showToast(`Added ${product.title} to bag`);
  };

  const handleAddConfiguredItem = (configured: {
    productId: string;
    variantId?: string;
    variantLabel: string;
    addonCodes: string[];
    addonLabels: string[];
    unitPrice: number;
    title: string;
    artType: string;
  }) => {
    const summaryParts = [configured.variantLabel, ...configured.addonLabels];
    const optionSummary = summaryParts.filter(Boolean).join(' · ');
    const uid = `${configured.productId}-${configured.variantId || 'base'}-${configured.addonCodes.join('_')}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.uid === uid);
      if (existing) {
        return prev.map((item) =>
          item.uid === uid ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          uid,
          productId: configured.productId,
          variantId: configured.variantId,
          title: configured.title,
          artType: configured.artType,
          optionSummary,
          addonCodes: configured.addonCodes,
          unitPrice: configured.unitPrice,
          qty: 1,
        },
      ];
    });

    showToast(`Added ${configured.title} to bag`);
  };

  const handleUpdateCartQty = (uid: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.uid === uid) {
            return { ...item, qty: item.qty + delta };
          }
          return item;
        })
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveCartItem = (uid: string) => {
    setCart((prev) => prev.filter((item) => item.uid !== uid));
    showToast('Item removed from bag');
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const totalCartCount = cart.reduce((acc, it) => acc + it.qty, 0);

  const scrollToCatalog = () => {
    const el = document.getElementById('catalogSection');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategory = (cat: string) => {
    setActiveCategory(cat);
    scrollToCatalog();
  };

  const handleResetHome = () => {
    setActiveCategory('all');
    setSearchQuery('');
    setIsWishlistActive(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <AtelierPreloader />

      {/* Header */}
      <Header
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        wishlistCount={wishlist.length}
        isWishlistActive={isWishlistActive}
        onToggleWishlistFilter={() => setIsWishlistActive((prev) => !prev)}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenCustomDrawer={() => setIsCustomOpen(true)}
        onOpenSizeGuide={() => setInfoModalTopic('size')}
        onResetHome={handleResetHome}
      />

      {/* Hero Section */}
      <Hero
        onSelectCategory={handleSelectCategory}
        onOpenProduct={handleOpenProduct}
        onOpenSizeGuide={() => setInfoModalTopic('size')}
      />

      {/* 01 — Editorial Craft & Material Philosophy */}
      <AtelierPhilosophy />

      {/* 02 — Asymmetric Signature Spotlight */}
      <SignatureSpotlight
        products={products}
        onOpenProduct={handleOpenProduct}
        onQuickAdd={handleQuickAdd}
      />

      {/* 03 — Main Catalog Section */}
      <CatalogGrid
        products={products}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        searchQuery={searchQuery}
        isWishlistActive={isWishlistActive}
        wishlist={wishlist}
        onToggleWishlist={handleToggleWishlist}
        onOpenProduct={handleOpenProduct}
        onQuickAdd={handleQuickAdd}
        onOpenCustomDrawer={() => setIsCustomOpen(true)}
        onOpenSizeGuide={() => setInfoModalTopic('size')}
        onResetFilters={() => {
          setActiveCategory('all');
          setSearchQuery('');
          setIsWishlistActive(false);
        }}
      />

      {/* Footer */}
      <Footer
        onSelectCategory={handleSelectCategory}
        onOpenCustomDrawer={() => setIsCustomOpen(true)}
        onOpenInfoModal={(topic) => setInfoModalTopic(topic)}
      />

      {/* Mobile Quick Sticky Dock */}
      <MobileDock
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        onResetHome={handleResetHome}
        onOpenCustomDrawer={() => setIsCustomOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        cartCount={totalCartCount}
      />

      {/* Product Detail Dialog */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onAddToCart={handleAddConfiguredItem}
        isWishlisted={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
        onOpenSizeGuide={() => {
          setIsProductModalOpen(false);
          setInfoModalTopic('size');
        }}
      />

      {/* Shopping Bag Drawer & Razorpay Magic Checkout */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
      />

      {/* Bespoke Commission Drawer */}
      <CommissionDrawer
        isOpen={isCustomOpen}
        onClose={() => setIsCustomOpen(false)}
      />

      {/* Thakurji Size & Care Info Modal */}
      <InfoModal
        isOpen={infoModalTopic !== null}
        topic={infoModalTopic || 'size'}
        onClose={() => setInfoModalTopic(null)}
      />

      {/* Toast */}
      <Toast message={toastMessage} />
    </>
  );
}
