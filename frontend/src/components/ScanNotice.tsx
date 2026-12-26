import { CloseIcon } from './icons'

interface Props {
  code: string | null
  onClose: () => void
}

export default function ScanNotice({ code, onClose }: Props) {
  if (!code) return null

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal modal-sm"
        onMouseDown={(event) => event.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
      >
        <div className="modal-head">
          <h3>الصنف مش موجود</h3>
          <button className="modal-close" onClick={onClose} aria-label="إغلاق">
            <CloseIcon />
          </button>
        </div>

        <div className="scan-body">
          <p>
            الباركود <span className="mono">{code}</span> مش موجود في قاعدة البيانات أو مش متعرّف عليه.
          </p>
          <p className="muted">
            اتأكد إن الصنف متسجل وعنده نفس الباركود، أو ضيفه الأول من صفحة الأصناف.
          </p>
        </div>

        <div className="modal-foot">
          <button className="btn primary" onClick={onClose}>
            تمام
          </button>
        </div>
      </div>
    </div>
  )
}
