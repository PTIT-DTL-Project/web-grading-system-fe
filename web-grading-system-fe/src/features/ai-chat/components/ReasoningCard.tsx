import { memo, useEffect, useState } from 'react'
import { SyncOutlined, BulbOutlined, DownOutlined } from '@ant-design/icons'
import { colors } from '../../../shared/theme/tokens'
import './reasoning-card.css'

interface Props {
  modelTurn: number | null
  text: string
  status: 'RUNNING' | 'COMPLETED'
  available: boolean
  onExpand?: () => void
  /** Stable item id, so the parent can restore the open state when the card is mounted again. */
  itemId?: string
  defaultOpen?: boolean
  onOpenChange?: (itemId: string, open: boolean) => void
}

export const ReasoningCard = memo(function ReasoningCard({ modelTurn, text, status, available, onExpand,
  itemId, defaultOpen, onOpenChange }: Props) {
  const [open, setOpen] = useState(defaultOpen ?? status === 'RUNNING')
  useEffect(() => {
    if (itemId) onOpenChange?.(itemId, open)
  }, [itemId, open, onOpenChange])
  // A finished turn without any reasoning has nothing to show: the provider skipped it.
  if (status === 'COMPLETED' && !available && !text) return null
  return (
    <section style={{ margin: '0 0 10px 42px', border: `1px solid ${colors.border}`, borderRadius: 8, background: colors.surface }}>
      <button type="button" onClick={() => setOpen(value => {
        if (!value) onExpand?.()
        return !value
      })}
        aria-expanded={open} aria-label={`Suy luận lượt ${modelTurn ?? '?'}`}
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px',
          background: 'transparent', border: 0, cursor: 'pointer', color: 'inherit', textAlign: 'left' }}>
        <BulbOutlined style={{ color: colors.primary }} />
        <span style={{ flex: 1, fontWeight: 600 }}>Suy luận lượt {modelTurn ?? '?'}</span>
        {status === 'RUNNING' && <SyncOutlined spin aria-label="Đang suy luận" />}
        <DownOutlined style={{ transform: open ? 'rotate(180deg)' : undefined }} />
      </button>
      {open && <div style={{ padding: '0 10px 10px' }}>
        {available || text ? <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', maxHeight: 320,
          overflowY: 'auto', margin: 0, fontFamily: 'inherit', fontSize: 12, lineHeight: 1.55 }}>
            {text}{status === 'RUNNING' && <span className="reasoning-cursor" aria-hidden="true" />}
          </pre>
          : <span style={{ fontSize: 12, color: colors.neutral }}>
              Đang chờ dữ liệu suy luận...
            </span>}
      </div>}
    </section>
  )
})
