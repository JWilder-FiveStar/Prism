import React, { useState, useCallback } from 'react'
import { Check, X } from 'lucide-react'

/* Diff types */
export interface DiffLine {
  type: 'added' | 'removed' | 'context' | 'collapse'
  lineNumber?: number
  content: string
  collapseCount?: number
  /** Hidden lines revealed when a collapse row is expanded (F-180) */
  collapsedLines?: DiffLine[]
}

export interface DiffHunk {
  lines: DiffLine[]
}

export interface DiffFile {
  path: string
  status: 'modified' | 'added' | 'deleted'
  additions: number
  deletions: number
  hunks: DiffHunk[]
}

interface DiffViewProps {
  files: DiffFile[]
  onAcceptFile: (path: string) => void
  onRejectFile: (path: string) => void
  onAcceptAll: () => void
  onRejectAll: () => void
}

/* F-083: File badge: 10px font, 1px 6px padding, 10px border-radius */
const FileBadge: React.FC<{ status: DiffFile['status'] }> = ({ status }) => {
  const colorMap: Record<DiffFile['status'], string> = {
    modified: 'var(--warning)',
    added: 'var(--success)',
    deleted: 'var(--error)',
  }
  const labelMap: Record<DiffFile['status'], string> = {
    modified: 'M',
    added: 'A',
    deleted: 'D',
  }

  return (
    <span
      style={{
        fontSize: 10,
        padding: '1px 6px',
        borderRadius: 10,
        background: `${colorMap[status]}20`,
        color: colorMap[status],
        fontWeight: 600,
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      {labelMap[status]}
    </span>
  )
}

/* Single diff line row — F-180: Collapsed regions expand on click */
const DiffLineRow: React.FC<{ line: DiffLine }> = ({ line }) => {
  const [expanded, setExpanded] = useState(false)

  if (line.type === 'collapse') {
    /* F-082: Collapsed regions: centered, --bg-surface bg, 2px vertical padding, 11px font, --text-ghost */
    /* F-180: Click to expand */
    if (expanded && line.collapsedLines) {
      return (
        <>
          {line.collapsedLines.map((cl, i) => (
            <DiffLineRow key={`expanded-${i}`} line={cl} />
          ))}
        </>
      )
    }

    return (
      <div
        onClick={() => setExpanded(true)}
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'var(--bg-surface)',
          padding: '2px 0',
          fontSize: 11,
          color: 'var(--text-ghost)',
          fontFamily: "'JetBrains Mono', monospace",
          cursor: 'pointer',
          transition: 'color 120ms ease-out',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-tertiary)' }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-ghost)' }}
      >
        {/* F-082 */}
        {line.collapseCount
          ? `··· ${line.collapseCount} unchanged lines ···`
          : line.content}
      </div>
    )
  }

  /* F-135: Added lines: rgba(34,197,94,0.08) bg, --success text */
  /* F-136: Removed lines: rgba(239,68,68,0.08) bg, --error text */
  const bgMap: Record<string, string> = {
    added: 'rgba(34,197,94,0.08)',
    removed: 'rgba(239,68,68,0.08)',
    context: 'transparent',
  }
  const colorMap: Record<string, string> = {
    added: 'var(--success)',
    removed: 'var(--error)',
    context: 'var(--text-secondary)',
  }
  const prefixMap: Record<string, string> = {
    added: '+',
    removed: '-',
    context: ' ',
  }

  return (
    /* F-081: Diff lines: 20px line-height, 12px h-padding, 36px line-num column (right-aligned, 8px right padding) */
    <div
      style={{
        display: 'flex',
        lineHeight: '20px',
        background: bgMap[line.type],
      }}
    >
      {/* Line number column: 36px, right-aligned, 8px right padding */}
      <span
        style={{
          width: 36,
          minWidth: 36,
          paddingRight: 8,
          textAlign: 'right',
          color: 'var(--text-ghost)',
          fontSize: 11,
          fontFamily: "'JetBrains Mono', monospace",
          userSelect: 'none',
          flexShrink: 0,
        }}
      >
        {line.lineNumber ?? ''}
      </span>

      {/* Prefix (+/-/space) */}
      <span
        style={{
          width: 16,
          minWidth: 16,
          textAlign: 'center',
          color: colorMap[line.type],
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 13,
          userSelect: 'none',
          flexShrink: 0,
        }}
      >
        {prefixMap[line.type]}
      </span>

      {/* F-114: Line content: JetBrains Mono 13px, pre whitespace */}
      <span
        style={{
          flex: 1,
          padding: '0 12px',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 13,
          color: colorMap[line.type],
          whiteSpace: 'pre',
        }}
      >
        {line.content}
      </span>
    </div>
  )
}

export const DiffView: React.FC<DiffViewProps> = ({
  files,
  onAcceptFile,
  onRejectFile,
  onAcceptAll,
  onRejectAll,
}) => {
  const totalAdditions = files.reduce((sum, f) => sum + f.additions, 0)
  const totalDeletions = files.reduce((sum, f) => sum + f.deletions, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* File list */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {files.map((file) => (
          <div
            key={file.path}
            style={{
              border: '1px solid var(--border-subtle)',
              borderRadius: 4,
              marginBottom: 8,
              overflow: 'hidden',
            }}
          >
            {/* F-080: File header: 6px 12px padding, --bg-surface bg, 1px bottom border subtle, flex, center, 8px gap */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 12px',
                background: 'var(--bg-surface)',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <FileBadge status={file.status} />

              <span
                style={{
                  flex: 1,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                  color: 'var(--text-primary)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {file.path}
              </span>

              <span
                style={{
                  fontSize: 11,
                  color: 'var(--success)',
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                +{file.additions}
              </span>
              <span
                style={{
                  fontSize: 11,
                  color: 'var(--error)',
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                -{file.deletions}
              </span>

              {/* F-084: Accept: --success bg, white text, 500 weight */}
              <button
                onClick={() => onAcceptFile(file.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '3px 8px',
                  borderRadius: 4,
                  border: 'none',
                  background: 'var(--success)',
                  color: '#FFFFFF',
                  fontWeight: 500,
                  fontSize: 11,
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                  transition: 'opacity 120ms ease-out', /* F-160 */
                }}
              >
                <Check size={12} />
                Accept
              </button>

              {/* F-084: Reject: transparent, inset 1px --border-default */}
              <button
                onClick={() => onRejectFile(file.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '3px 8px',
                  borderRadius: 4,
                  border: 'none',
                  background: 'transparent',
                  boxShadow: 'inset 0 0 0 1px var(--border-default)',
                  color: 'var(--text-primary)',
                  fontWeight: 500,
                  fontSize: 11,
                  fontFamily: 'Inter, sans-serif',
                  cursor: 'pointer',
                  transition: 'background-color 120ms ease-out', /* F-160 */
                }}
              >
                <X size={12} />
                Reject
              </button>
            </div>

            {/* Diff lines */}
            <div style={{ background: 'var(--bg-base)' }}>
              {file.hunks.map((hunk, hi) => (
                <div key={hi}>
                  {hunk.lines.map((line, li) => (
                    <DiffLineRow key={`${hi}-${li}`} line={line} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Summary bar at bottom: --bg-surface, flex space-between */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '6px 12px',
          background: 'var(--bg-surface)',
          borderTop: '1px solid var(--border-subtle)',
          flexShrink: 0,
        }}
      >
        {/* Left: summary text */}
        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
          Claude modified {files.length} file{files.length !== 1 ? 's' : ''} ·{' '}
          <span style={{ color: 'var(--success)' }}>+{totalAdditions}</span>{' '}
          <span style={{ color: 'var(--error)' }}>-{totalDeletions}</span>
        </span>

        {/* Right: Accept all / Reject all pills */}
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={onAcceptAll}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 10px',
              borderRadius: 4,
              border: 'none',
              background: 'var(--success)',
              color: '#FFFFFF',
              fontWeight: 500,
              fontSize: 11,
              fontFamily: 'Inter, sans-serif',
              cursor: 'pointer',
            }}
          >
            <Check size={12} />
            Accept all
          </button>
          <button
            onClick={onRejectAll}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 10px',
              borderRadius: 4,
              border: 'none',
              background: 'transparent',
              boxShadow: 'inset 0 0 0 1px var(--border-default)',
              color: 'var(--text-primary)',
              fontWeight: 500,
              fontSize: 11,
              fontFamily: 'Inter, sans-serif',
              cursor: 'pointer',
            }}
          >
            <X size={12} />
            Reject all
          </button>
        </div>
      </div>
    </div>
  )
}
