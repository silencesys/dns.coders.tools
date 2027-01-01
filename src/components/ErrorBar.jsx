import React from 'react'

// Icons
import { ExclamationTriangleIcon } from '@heroicons/react/20/solid'

function ErrorBar (props) {
  return (
    <div className="dnsc__error-message" role="alert">
      <ExclamationTriangleIcon /> {props.message}
    </div>
  )
}

export default ErrorBar
