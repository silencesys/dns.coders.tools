import React, { useEffect, useRef } from 'react'

function Checkbox ({ indeterminate = false, ...props }) {
  const input = useRef(null)

  // Indeterminate state can be set only from JavaScript
  useEffect(() => {
    input.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <input ref={input} type="checkbox" className="dnsc__checkbox" {...props} />
  )
}

export default Checkbox
