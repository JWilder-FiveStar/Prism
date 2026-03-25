import React, { useState } from 'react';
import { X } from 'lucide-react';

/*
 * F-006: 34px height, 4px h-padding, surface bg, 1px bottom border subtle
 * F-103: Tabs 13px, 400 weight inactive / 500 active, 14px h-padding, 6px gap
 * F-160: Hover transitions 120ms ease-out
 * F-164: Motion respects prefers-reduced-motion
 * F-171: Tabs support click to switch, middle-click to close
 * F-172: Tab "+" button creates a new terminal tab
 */

interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** Accent color for tab icon indicator (e.g., TS blue, preview green) */
  iconColor?: string;
}

interface TabBarProps {
  tabs: Tab[];
  activeTabId: string;
  onTabClick: (id: string) => void;
  onTabClose: (id: string) => void;
  onNewTab: () => void;
}

export default function TabBar({
  tabs,
  activeTabId,
  onTabClick,
  onTabClose,
  onNewTab,
}: TabBarProps) {
  return (
    <div
      style={{
        // F-006: 34px height, 4px h-padding, surface bg, 1px bottom border subtle
        height: '34px',
        minHeight: '34px',
        padding: '0 4px',
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'stretch',
        // F-103: 6px gap between tabs
        gap: '6px',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId;

        return (
          <button
            key={tab.id}
            className="transition-hover"
            onClick={() => onTabClick(tab.id)}
            // F-171: Middle-click to close
            onAuxClick={(e) => {
              if (e.button === 1) onTabClose(tab.id);
            }}
            style={{
              // F-103: 13px, 14px h-padding
              fontSize: '13px',
              fontFamily: 'var(--font-ui)',
              letterSpacing: '-0.01em',
              fontWeight: isActive ? 500 : 400, // F-103: 400 inactive / 500 active
              padding: '0 14px',
              border: 'none',
              borderBottom: isActive
                ? '2px solid var(--accent)' // Active tab: 2px bottom border accent
                : '2px solid transparent',
              background: 'transparent',
              color: isActive
                ? 'var(--text-primary)' // Active: text-primary
                : 'var(--text-tertiary)', // Inactive: text-tertiary
              cursor: 'default',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              position: 'relative',
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                e.currentTarget.style.color = 'var(--text-secondary)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                e.currentTarget.style.color = 'var(--text-tertiary)';
              }
            }}
          >
            {/* Tab icon with optional color indicator */}
            {tab.icon && (
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  color: tab.iconColor || 'currentColor',
                }}
              >
                {tab.icon}
              </span>
            )}
            <span>{tab.label}</span>
            {/* Close button — appears on hover or active */}
            <span
              className="transition-hover"
              onClick={(e) => {
                e.stopPropagation();
                onTabClose(tab.id);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '2px',
                borderRadius: '3px',
                color: 'var(--text-ghost)',
                cursor: 'default',
                marginLeft: '2px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--text-ghost)';
              }}
            >
              <X size={12} strokeWidth={1.5} />
            </span>
          </button>
        );
      })}

      {/* F-172: "+" button creates a new terminal tab */}
      <button
        aria-label="New tab"
        className="transition-hover"
        onClick={onNewTab}
        style={{
          // "+": text-ghost, 16px font, 10px h-padding
          fontSize: '16px',
          padding: '0 10px',
          background: 'transparent',
          border: 'none',
          color: 'var(--text-ghost)',
          cursor: 'default',
          display: 'flex',
          alignItems: 'center',
          fontWeight: 300,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = 'var(--text-secondary)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'var(--text-ghost)';
        }}
      >
        +
      </button>
    </div>
  );
}
