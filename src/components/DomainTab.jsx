import React, { useEffect } from 'react'

// Icons
import { ArrowPathIcon, CheckBadgeIcon, XCircleIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/20/solid'

// Store
import { useDispatch, useSelector } from 'react-redux'
import { domainKey } from '../store/domainSlice'
import { checkDomain } from '../store/checkSlice'

// Components
import Checkbox from './Checkbox'
import ErrorBar from './ErrorBar'

const CHECK_INTERVAL = 300000 // 5 min

function DomainTab ({ domain, selected, onSelect, onRemove }) {
  const { name, type, expectedValue, cloudflare } = domain
  const dispatch = useDispatch()
  const check = useSelector(state => state.checks[domainKey(domain)]) || {}

  const matches = Boolean(cloudflare?.includes(expectedValue))
  const waiting = Boolean(expectedValue) && !matches

  // Keep checking until the expected value shows up
  useEffect(() => {
    if (!waiting) return

    const interval = setInterval(() => {
      dispatch(checkDomain({ name, type }))
    }, CHECK_INTERVAL)

    return () => clearInterval(interval)
  }, [waiting, name, type])

  const renderValues = () => {
    const values = []

    if (expectedValue) {
      values.push(
        <li key="expected">
          {matches
            ? <span className="dnsc__updated"><CheckBadgeIcon /></span>
            : <span className="dnsc__not-updated"><XCircleIcon /></span>
          } {expectedValue}
        </li>
      )
    }

    if (cloudflare?.length === 0) {
      values.push(<li key="current">No {type} record found</li>)
    } else if (cloudflare && !matches) {
      values.push(<li key="current">{cloudflare.join(', ')}</li>)
    }

    return values
  }

  return (
    <div className={`dnsc__domain-tab ${selected ? 'dnsc__domain-tab--selected' : ''}`}>
      <h2 className="dnsc__domain-tab__title">
        <Checkbox checked={selected} onChange={onSelect} aria-label={`Select ${name} (${type})`} />
        <span className="dnsc__domain-tab__name">{name}</span>
        <a className="dnsc__domain-tab__external-link" href={`http://${name.includes(':') ? `[${name}]` : name}`} rel="noopener noreferrer nofollow" target="_blank" aria-label="Open domain in new window">
          <ArrowTopRightOnSquareIcon />
        </a>
      </h2>
      <span className="dnsc__domain-tab__record">
        <strong>Record type: </strong>
        {type}
      </span>
      <ul className="dnsc__domain-tab__value-list">
        {renderValues()}
      </ul>
      {check.error && <ErrorBar message={check.error} />}
      <button type="button" className="dnsc__button dnsc__button__primary" onClick={() => dispatch(checkDomain({ name, type }))}>
        <ArrowPathIcon className={check.pending ? 'dnsc__icon--spinning' : ''} />
        update
      </button>
      <button type="button" className="dnsc__button__danger" onClick={onRemove}>remove</button>
      {check.updatedAt && <span key={check.updatedAt} className="dnsc__status-update">Updated!</span>}
    </div>
  )
}

export default DomainTab
