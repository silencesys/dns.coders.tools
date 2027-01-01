import React, { useEffect, useRef, useState } from 'react'

// Icons
import { CheckIcon, ChevronDownIcon } from '@heroicons/react/20/solid'

// Follows the "select-only combobox" pattern from ARIA Authoring Practices: focus
// stays on the button, the highlighted option is announced via activedescendant.
function Select ({ id, labelId, options, value, disabled, onChange }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const list = useRef(null)
  const typed = useRef({ text: '', at: 0 })

  useEffect(() => {
    if (open) {
      list.current.children[active]?.scrollIntoView({ block: 'nearest' })
    }
  }, [open, active])

  const show = () => {
    setActive(Math.max(options.indexOf(value), 0))
    setOpen(true)
  }

  const pick = index => {
    onChange(options[index])
    setOpen(false)
  }

  const findTyped = key => {
    const now = Date.now()
    const text = now - typed.current.at > 700 ? key : typed.current.text + key
    typed.current = { text, at: now }
    return options.findIndex(option => option.toLowerCase().startsWith(text.toLowerCase()))
  }

  const onKeyDown = e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return

    const last = options.length - 1
    const moves = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last
    }

    if (e.key in moves) {
      e.preventDefault()
      open ? setActive(moves[e.key]) : show()
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      open ? pick(active) : show()
    } else if (e.key === 'Escape' && open) {
      e.preventDefault()
      setOpen(false)
    } else if (e.key === 'Tab' && open) {
      pick(active)
    } else if (e.key.length === 1) {
      const index = findTyped(e.key)
      setOpen(true)
      setActive(index > -1 ? index : Math.max(options.indexOf(value), 0))
    }
  }

  return (
    <div className="dnsc__select">
      <button
        id={id}
        type="button"
        role="combobox"
        className="dnsc__form__input dnsc__select__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${labelId} ${id}`}
        aria-activedescendant={open ? `${id}-${options[active]}` : undefined}
        disabled={disabled}
        onClick={() => open ? setOpen(false) : show()}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        {value}
        <ChevronDownIcon />
      </button>
      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        className="dnsc__select__list"
        aria-labelledby={labelId}
        hidden={!open}
        // Keep the focus on the button when the list is clicked or scrolled
        onMouseDown={e => e.preventDefault()}
      >
        {options.map((option, index) => (
          <li
            key={option}
            id={`${id}-${option}`}
            role="option"
            className={`dnsc__select__option ${index === active ? 'dnsc__select__option--active' : ''}`}
            aria-selected={option === value}
            onMouseMove={() => setActive(index)}
            onClick={() => pick(index)}
          >
            {option}
            {option === value && <CheckIcon />}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Select
