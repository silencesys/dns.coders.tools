import React, { useEffect, useState } from 'react'
import axios from 'axios'

// Icons
import { RefreshIcon, BadgeCheckIcon, XCircleIcon, ExternalLinkIcon } from '@heroicons/react/solid'

// Store
import { useDispatch } from 'react-redux'
import { update, remove } from '../store/domainSlice'

// Utils
import { normalizeIp, toReverseName, normalizeHostname } from '../utils/ip'

// Components
import ErrorBar from './ErrorBar'

// Numeric code of PTR records in DNS responses
const PTR_RECORD = 12

function DomainTab (props) {
  const dispatch = useDispatch()
  const [updated, setUpdated] = useState(false)
  const [errorMessage, setErrorMessage] = useState({})
  const ip = normalizeIp(props.name)
  let updateInterval = 0
  let timeout = 0

  const checkDns = async () => {
    clearTimeout(timeout)
    const queryName = ip ? toReverseName(ip) : props.name
    const url = `https://cloudflare-dns.com/dns-query?name=${queryName}&type=${props.type}`
    try {
      const response = await axios.get(url, {
        headers: {
          accept: 'application/dns-json'
        }
      })
      // Anything else than NOERROR (0) and NXDOMAIN (3) is a failed lookup, not
      // a missing PTR record
      if (props.type === 'PTR' && ![0, 3].includes(response.data.Status)) {
        throw new Error(`DNS lookup failed with status ${response.data.Status}`)
      }
      setUpdated(true)
      timeout = setTimeout(() => {
        setUpdated(false)
      }, 3000)
      setErrorMessage({})
      if (props.type === 'PTR') {
        // Skip CNAMEs of delegated reverse zones and never fall back to
        // Authority, its SOA record would look like a domain of the IP
        return (response.data.Answer || [])
          .filter(answer => answer.type === PTR_RECORD)
          .map(answer => ({ ...answer, data: normalizeHostname(answer.data) }))
      }
      return response.data.Answer || response.data.Authority
    } catch (error) {
      // @TODO: add proper error handling
      setErrorMessage({
        message: 'Something went wrong'
      })
    }
  }

  const updateStoredDns = async () => {
    try {
      const records = await checkDns()
      const mapedRecords = records.map(answer => answer.data)
      clearInterval(updateInterval)

      if (!mapedRecords.includes(props.expectedValue)) {
        updateInterval = setInterval(async () => {
          console.log(`DEBUG: Checking for ${props.name} s`)
          updateStoredDns()
        }, 300000) // 5 min
      }

      dispatch(update({ ...props, cloudflare: mapedRecords }))
    } catch (error) {
      // @TODO: add proper error handling
      setErrorMessage({
        message: 'Something went wrong'
      })
    }
  }

  const showErrorMessage = () => {
    if (errorMessage.message) {
      return (
        <ErrorBar {...errorMessage} />
      )
    }
  }

  const removeDomain = (e) => {
    e.preventDefault()
    const confirmed = confirm(`Are you sure you want to delete domain ${props.name} from the list? This action can not be undone.`)
    if (confirmed) {
      dispatch(remove(props))
    }
  }

  const renderValues = () => {
    const values = []

    if (props.expectedValue) {
      values.push(<li key="expected">{valuesAreEqual()} {props.expectedValue}</li>)
    }

    if (props.type === 'PTR' && props.cloudflare?.length === 0) {
      values.push(<li key="current">No PTR record found</li>)
    } else if (props.cloudflare && !props.cloudflare?.includes(props.expectedValue)) {
      values.push(<li key="current">{props.cloudflare?.join(', ')}</li>)
    }

    return values
  }

  const valuesAreEqual = () => {
    if (props.cloudflare?.includes(props.expectedValue)) {
      return (<span className="dnsc__updated"><BadgeCheckIcon /></span>)
    } else {
      return (<span className="dnsc__not-updated"><XCircleIcon /></span>)
    }
  }

  const showUpdatedInfo = () => {
    if (updated) {
      return (<span className="dnsc__status-update">Updated!</span>)
    }
  }

  useEffect(async () => {
    if (props.expectedValue) {
      if (!props.cloudflare?.includes(props.expectedValue)) {
        updateInterval = setInterval(async () => {
          console.log(`DEBUG: Checking for ${props.name}`)
          updateStoredDns()
        }, 300000) // 5 min
      }
    } else {
      clearInterval(updateInterval)
    }

    if (props.cloudflare === undefined || props.cloudflare.length === 0) {
      updateStoredDns()
    }

    return function cleanup () {
      clearInterval(updateInterval)
      clearTimeout(timeout)
    }
  }, [])

  return (
    <div className="dnsc__domain-tab">
      <h2 className="dnsc__domain-tab__title">
        {props.name}
        <a className="dnsc__domain-tab__external-link" href={`http://${ip?.includes(':') ? `[${ip}]` : props.name}`} rel="noopener noreferrer nofollow" target="_blank" aria-label="Open domain in new window">
          <ExternalLinkIcon />
        </a>
      </h2>
      <span className="dnsc__domain-tab__record">
        <strong>Record type: </strong>
        {props.type}
      </span>
      <ul className="dnsc__domain-tab__value-list">
        {renderValues()}
      </ul>
      {showErrorMessage()}
      <button className="dnsc__button dnsc__button__primary" onClick={updateStoredDns}>
        <RefreshIcon />
        update
      </button>
      <button className="dnsc__button__danger" onClick={removeDomain}>remove</button>
      {showUpdatedInfo()}
    </div>
  )
}

export default DomainTab
