import React from 'react'

interface EditorLine {
  lineNumber: number
  content: string
  /* Token types for syntax highlighting spans */
  tokens?: Array<{
    text: string
    type: 'keyword' | 'string' | 'function' | 'number' | 'type' | 'comment' | 'punctuation' | 'plain'
  }>
}

interface EditorPanelProps {
  lines?: EditorLine[]
  fileName?: string
  language?: string
}

/* Map token types to CSS custom property names */
/* F-150 through F-156: Syntax highlighting colors */
const tokenColorMap: Record<string, string> = {
  keyword: 'var(--syntax-keyword)',       /* F-150 */
  string: 'var(--syntax-string)',         /* F-151 */
  function: 'var(--syntax-function)',     /* F-152 */
  number: 'var(--syntax-number)',         /* F-153 */
  type: 'var(--syntax-type)',             /* F-154 */
  comment: 'var(--syntax-comment)',       /* F-155 */
  punctuation: 'var(--syntax-punctuation)', /* F-156 */
  plain: 'var(--text-primary)',
}

export const EditorPanel: React.FC<EditorPanelProps> = ({
  lines = [],
  fileName,
  language,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: 'var(--bg-base)',
        overflow: 'hidden',
      }}
    >
      {/* File info header (optional) */}
      {fileName && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '4px 12px',
            background: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-subtle)',
            fontSize: 12,
            color: 'var(--text-secondary)',
            fontFamily: 'Inter, sans-serif',
            flexShrink: 0,
          }}
        >
          <span>{fileName}</span>
          {language && (
            <span
              style={{
                marginLeft: 'auto',
                fontSize: 10,
                color: 'var(--text-ghost)',
                textTransform: 'uppercase',
              }}
            >
              {language}
            </span>
          )}
        </div>
      )}

      {/* Code area with line numbers */}
      {/* F-051: Code area 8px top/bottom, 8px left padding, JetBrains Mono 13px */}
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          display: 'flex',
          padding: '8px 0', /* F-051: 8px top/bottom */
        }}
      >
        {/* F-050: Line numbers 44px wide, right-aligned, 10px right padding, --text-ghost, JetBrains Mono 12px, 20px line-height */}
        <div
          style={{
            width: 44,
            minWidth: 44,
            flexShrink: 0,
            userSelect: 'none',
            textAlign: 'right',
            paddingRight: 10,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            color: 'var(--text-ghost)',
            lineHeight: '20px',
          }}
        >
          {lines.map((line) => (
            <div
              key={line.lineNumber}
              style={{
                lineHeight: '20px',
                minHeight: 20,
              }}
            >
              {line.lineNumber}
            </div>
          ))}
        </div>

        {/* Code content */}
        {/* F-051: 8px left padding, JetBrains Mono 13px */}
        <div
          style={{
            flex: 1,
            paddingLeft: 8,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 'var(--font-size-editor)', /* F-101: 14px editor font */
            lineHeight: '20px',
          }}
        >
          {lines.map((line) => (
            /* Each line is a div with 20px line-height, nowrap, min-height 20px */
            <div
              key={line.lineNumber}
              style={{
                lineHeight: '20px',
                minHeight: 20,
                whiteSpace: 'nowrap',
              }}
            >
              {line.tokens ? (
                line.tokens.map((token, ti) => (
                  <span
                    key={ti}
                    style={{ color: tokenColorMap[token.type] || 'var(--text-primary)' }}
                  >
                    {token.text}
                  </span>
                ))
              ) : (
                <span style={{ color: 'var(--text-primary)' }}>{line.content}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
