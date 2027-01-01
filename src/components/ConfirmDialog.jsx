import React, { useLayoutEffect, useRef } from 'react'

function ConfirmDialog ({ title, confirmLabel, onConfirm, onCancel, children }) {
  const dialog = useRef(null)
  const cancelButton = useRef(null)

  // Modal dialog traps the focus and closing it returns the focus back
  useLayoutEffect(() => {
    const element = dialog.current
    element.showModal()
    cancelButton.current.focus()
    return () => element.close()
  }, [])

  // Escape key
  const cancel = e => {
    e.preventDefault()
    onCancel()
  }

  // Content fills the whole dialog, so only backdrop clicks target the dialog
  const onBackdropClick = e => {
    if (e.target === dialog.current) onCancel()
  }

  return (
    <dialog
      ref={dialog}
      className="dnsc__dialog"
      role="alertdialog"
      aria-labelledby="dialog-title"
      aria-describedby="dialog-message"
      onCancel={cancel}
      onMouseDown={onBackdropClick}
    >
      <div className="dnsc__dialog__content">
        <h2 id="dialog-title" className="dnsc__dialog__title">{title}</h2>
        <div id="dialog-message" className="dnsc__dialog__message">{children}</div>
        <div className="dnsc__dialog__actions">
          <button ref={cancelButton} type="button" className="dnsc__button__secondary" onClick={onCancel}>cancel</button>
          <button type="button" className="dnsc__button__danger dnsc__button__danger--filled" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </dialog>
  )
}

export default ConfirmDialog
