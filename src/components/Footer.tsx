'use client';

import React from 'react';
import Link from 'next/link';
import { InfoModalTopic } from './InfoModal';

interface FooterProps {
  onSelectCategory: (cat: string) => void;
  onOpenCustomDrawer: () => void;
  onOpenInfoModal: (topic: InfoModalTopic) => void;
}

export function Footer({ onSelectCategory, onOpenCustomDrawer, onOpenInfoModal }: FooterProps) {
  return (
    <footer className="bg-surface border-t border-ink/10 mt-14 pb-24 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-ink/10">
          <div className="lg:col-span-1">
            <span className="font-serif text-2xl font-bold text-mayur">KalaVrinda</span>
            <p className="text-xs text-muted mt-2 leading-relaxed">
              Hand-dotted sacred geometry mandalas and handcrafted Vrindavan poshaks designed for daily worship and calm interiors.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-3">Collections</h4>
            <ul className="space-y-2 text-xs text-muted">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('mandala')}
                  className="hover:text-mayur transition-colors"
                >
                  Mandala Art
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('poshak')}
                  className="hover:text-mayur transition-colors"
                >
                  Krishna Poshak
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('combo')}
                  className="hover:text-mayur transition-colors"
                >
                  Altar &amp; Poshak Sets
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCustomDrawer}
                  className="hover:text-mayur transition-colors"
                >
                  Bespoke Commissions
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-3">Sizing &amp; Care</h4>
            <ul className="space-y-2 text-xs text-muted">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('size')}
                  className="hover:text-mayur transition-colors"
                >
                  Thakurji Size &amp; Ghera Guide
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('shipping')}
                  className="hover:text-mayur transition-colors"
                >
                  Packaging &amp; Insured Dispatch
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('care')}
                  className="hover:text-mayur transition-colors"
                >
                  Mandala &amp; Zardozi Care
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('exchange')}
                  className="hover:text-mayur transition-colors"
                >
                  Size Exchange &amp; Support
                </button>
              </li>
              <li>
                <Link href="/track" className="hover:text-mayur transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-mayur transition-colors">
                  Studio Admin
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-3">Studio Desk</h4>
            <p className="text-xs text-muted leading-relaxed">
              Mon–Sat, 10:00 AM – 7:00 PM IST<br />
              WhatsApp Desk: +91 98290 44108<br />
              Orders above ₹1,499 ship free across India.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-muted">
          <p>KalaVrinda Studio — Handcrafted Mandala &amp; Shringar Works</p>
          <p>Razorpay Magic Checkout, UPI, Cards &amp; OTP-Verified Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
