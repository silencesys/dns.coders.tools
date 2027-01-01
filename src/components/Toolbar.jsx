import React from 'react'

// Icons
import { ArrowPathIcon } from '@heroicons/react/20/solid'

// Components
import Checkbox from './Checkbox'

function Toolbar ({ total, selected, onToggleAll, onUpdate, onRemove }) {
  const allSelected = selected === total

  return (
    <div className="dnsc__toolbar" role="group" aria-label="Selected items">
      <label className="dnsc__toolbar__select-all">
        <Checkbox
          checked={allSelected}
          indeterminate={selected > 0 && !allSelected}
          onChange={onToggleAll}
        />
        Select all
      </label>
      <span className="dnsc__toolbar__count" role="status">
        {selected > 0 && `${selected} of ${total} selected`}
      </span>
      {selected > 0 && (
        <div className="dnsc__toolbar__actions">
          <button type="button" className="dnsc__button dnsc__button__primary" onClick={onUpdate}>
            <ArrowPathIcon />
            update selected
          </button>
          <button type="button" className="dnsc__button__danger" onClick={onRemove}>remove selected</button>
        </div>
      )}
    </div>
  )
}

export default Toolbar
