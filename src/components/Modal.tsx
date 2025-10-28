import React, { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  // Handle ESC key, body scroll, and focus trap
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      
      document.addEventListener('keydown', handleEscape);
      
      // Focus trap
      if (modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        const handleTab = (e: KeyboardEvent) => {
          if (e.key === 'Tab') {
            if (e.shiftKey) {
              if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement?.focus();
              }
            } else {
              if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement?.focus();
              }
            }
          }
        };

        document.addEventListener('keydown', handleTab);
        firstElement?.focus();

        return () => {
          document.removeEventListener('keydown', handleTab);
          document.removeEventListener('keydown', handleEscape);
          document.body.style.overflow = 'unset';
        };
      }
      
      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = 'unset';
      };
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1.5rem',
        overflow: 'hidden',
        animation: 'modalBackdropFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      onClick={onClose}
    >
      <style>
        {`
          @keyframes modalBackdropFadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }
          
          @keyframes modalSlideIn {
            from {
              opacity: 0;
              transform: translateY(16px) scale(0.96);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }
          
          /* Hide scrollbar but keep functionality */
          .modal-content::-webkit-scrollbar {
            width: 6px;
          }
          
          .modal-content::-webkit-scrollbar-track {
            background: transparent;
          }
          
          .modal-content::-webkit-scrollbar-thumb {
            background: #e2e8f0;
            border-radius: 3px;
          }
          
          .modal-content::-webkit-scrollbar-thumb:hover {
            background: #cbd5e1;
          }
          
          /* Button press effect */
          .modal-button:active {
            transform: scale(0.98);
          }
        `}
      </style>
      <div
        ref={modalRef}
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '1.25rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)',
          maxWidth: '560px',
          width: '100%',
          maxHeight: 'calc(100vh - 3rem)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'modalSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1.75rem 2rem 1.25rem',
            borderBottom: '1px solid #f1f5f9',
            background: 'linear-gradient(to bottom, #ffffff 0%, #fafbfc 100%)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <h2 
              style={{ 
                fontSize: '1.375rem', 
                fontWeight: 600, 
                color: '#0f172a',
                margin: 0,
                letterSpacing: '-0.025em',
                lineHeight: 1.3,
              }}
            >
              {title}
            </h2>
            <p style={{
              fontSize: '0.8125rem',
              color: '#64748b',
              margin: 0,
              fontWeight: 400,
            }}>
              {title.includes('Edit') ? 'Modify the time slot details below' : 'Select a day and time range'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="modal-button"
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '0.625rem',
              cursor: 'pointer',
              padding: '0.625rem',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
              width: '2.5rem',
              height: '2.5rem',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#f1f5f9';
              e.currentTarget.style.borderColor = '#cbd5e1';
              e.currentTarget.style.color = '#475569';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#f8fafc';
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.color = '#64748b';
            }}
            aria-label="Close modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>
        
        {/* Content */}
        <div
          className="modal-content"
          style={{
            padding: '2rem',
            overflowY: 'auto',
            overflowX: 'hidden',
            flex: 1,
            background: '#ffffff',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;