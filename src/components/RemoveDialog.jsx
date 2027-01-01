import React from 'react'

// Store
import { domainKey } from '../store/domainSlice'

// Components
import ConfirmDialog from './ConfirmDialog'

const MAX_LISTED = 5

function RemoveDialog ({ domains, onConfirm, onCancel }) {
  if (domains.length === 1) {
    const [{ name, type }] = domains
    return (
      <ConfirmDialog title={`Remove ${name}?`} confirmLabel="remove" onConfirm={onConfirm} onCancel={onCancel}>
        <p>Its {type} record will be removed from the list. This action can not be undone.</p>
      </ConfirmDialog>
    )
  }

  const listed = domains.length > MAX_LISTED + 1 ? domains.slice(0, MAX_LISTED) : domains

  return (
    <ConfirmDialog title={`Remove ${domains.length} items?`} confirmLabel={`remove ${domains.length} items`} onConfirm={onConfirm} onCancel={onCancel}>
      <p>These items will be removed from the list. This action can not be undone.</p>
      <ul className="dnsc__dialog__list">
        {listed.map(domain => (
          <li key={domainKey(domain)}>{domain.name} ({domain.type})</li>
        ))}
        {listed.length < domains.length && <li>and {domains.length - listed.length} more</li>}
      </ul>
    </ConfirmDialog>
  )
}

export default RemoveDialog
