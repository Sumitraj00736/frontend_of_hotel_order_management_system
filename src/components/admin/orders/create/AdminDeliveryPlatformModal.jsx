import React, { useEffect, useState } from 'react';
import { Check, PhoneCall, Globe, X } from 'lucide-react';
import './AdminDeliveryPlatformModal.css';

const PLATFORMS = [
  {
    name: 'Direct Order',
    icon: PhoneCall,
    description: 'Phone, walk-in, and other orders handled directly by your team.',
    meta: 'Available now',
    available: true
  },
  {
    name: 'Website',
    icon: Globe,
    description: 'Orders placed through your restaurant’s online ordering page.',
    meta: 'Not connected yet',
    available: false
  }
];

const AdminDeliveryPlatformModal = ({ show, onClose, onContinue }) => {
  const [selectedPlatform, setSelectedPlatform] = useState('Direct Order');

  useEffect(() => {
    if (!show) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="admin-delivery-platform-overlay" onClick={onClose}>
      <section
        className="admin-delivery-platform-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delivery-platform-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-delivery-platform-modal">
          <header className="admin-delivery-platform-header">
            <div>
              <span className="admin-delivery-platform-kicker">Order intake</span>
              <h2 id="delivery-platform-title">Select a delivery source</h2>
              <p className="admin-delivery-platform-subtitle">
                Choose where this order came from to keep your order records organized.
              </p>
            </div>
            <button type="button" className="admin-delivery-platform-close" onClick={onClose} aria-label="Close">
              <X size={19} />
            </button>
          </header>

          <div className="admin-delivery-platform-body">
            <div className="admin-delivery-platform-section-label">Available sources</div>
            <div className="admin-delivery-platform-grid" role="radiogroup" aria-label="Delivery order source">
              {PLATFORMS.map((platform) => {
                const Icon = platform.icon;
                const isSelected = selectedPlatform === platform.name;
                return (
                  <button
                    key={platform.name}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={!platform.available}
                    className={`admin-platform-option ${isSelected ? 'is-selected' : ''} ${!platform.available ? 'is-disabled' : ''}`}
                    onClick={() => setSelectedPlatform(platform.name)}
                  >
                    <span className="admin-platform-option-top">
                      <span className={`admin-platform-option-icon ${platform.available ? 'is-direct' : 'is-website'}`}>
                        <Icon size={19} />
                      </span>
                      <span className="admin-platform-option-copy">
                        <span className="admin-platform-option-title">{platform.name}</span>
                        <span className="admin-platform-option-meta">
                          <span className={`admin-platform-status-dot ${platform.available ? 'is-live' : ''}`} />
                          {platform.meta}
                        </span>
                      </span>
                      <span className={`admin-platform-option-radio ${isSelected ? 'is-selected' : ''}`} aria-hidden="true">
                        {isSelected && <Check size={13} strokeWidth={3} />}
                      </span>
                    </span>
                    <span className="admin-platform-option-description">{platform.description}</span>
                    {!platform.available && <span className="admin-platform-option-badge">Coming soon</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <footer className="admin-delivery-platform-footer">
            <span className="admin-delivery-platform-selection">
              <span className="admin-delivery-platform-selection-dot" />
              Selected <strong>{selectedPlatform}</strong>
            </span>
            <div className="admin-delivery-platform-actions">
              <button type="button" className="admin-delivery-platform-secondary-btn" onClick={onClose}>
                Cancel
              </button>
              <button type="button" className="admin-delivery-platform-primary-btn" onClick={() => onContinue(selectedPlatform)}>
                Continue to menu <span aria-hidden="true">→</span>
              </button>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
};

export default AdminDeliveryPlatformModal;
