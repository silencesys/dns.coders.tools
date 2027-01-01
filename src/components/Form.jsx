import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { add } from '../store/domainSlice'
import { checkDomain } from '../store/checkSlice'
import { normalizeIp, normalizeHostname } from '../utils/ip'
import ErrorBar from './ErrorBar'
import Select from './Select'

const RECORD_TYPES = ['A', 'AAAA', 'MX', 'CNAME', 'TXT', 'NETLIFY', 'ALIAS', 'SPF', 'SRV', 'CAA', 'NS', 'PTR']

function Form () {
  const [name, setName] = useState('')
  const [type, setType] = useState('A')
  const [expectedValue, setExpectedValue] = useState('')
  const [nameError, setNameError] = useState('')

  const onNameChange = e => {
    setName(e.target.value)
    setNameError('')
  }
  const onExpectedValueChange = e => setExpectedValue(e.target.value)

  // IP addresses can be only looked up via their PTR records
  const ip = normalizeIp(name)
  const recordType = ip ? 'PTR' : type

  const dispatch = useDispatch()

  const addDomain = (e) => {
    e.preventDefault()
    if (ip || name.match(/^(?!-\:)[-a-zA-Z0-9.]{2,256}\.[a-zA-Z]{2,8}$/g)) {
      const domain = {
        name: ip || name,
        type: recordType,
        expectedValue: recordType === 'PTR' ? normalizeHostname(expectedValue) : expectedValue
      }
      dispatch(add(domain))
      dispatch(checkDomain(domain))
      setName('')
      setType('A')
      setExpectedValue('')
      setNameError('')
    } else {
      setNameError('Value must be domain name or IP address eg. example.com or 1.1.1.1')
    }
  }

  return (
    <div className="dnsc__form__wrapper">
      <form className="dnsc__form" onSubmit={addDomain} autoComplete="off" noValidate>
        <div className="dnsc__form__input-group">
          <label htmlFor="name" className="dnsc__form__label">
            Query name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="example.com or 1.1.1.1"
            className="dnsc__form__input"
            value={name}
            onChange={onNameChange}
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(nameError)}
          />
        </div>
        <div className="dnsc__form__input-group">
          <label id="target-label" htmlFor="target" className="dnsc__form__label">
            Target
          </label>
          <Select
            id="target"
            labelId="target-label"
            options={RECORD_TYPES}
            value={recordType}
            disabled={Boolean(ip)}
            onChange={setType}
          />
        </div>
        <div className="dnsc__form__input-group">
          <label htmlFor="expected-value" className="dnsc__form__label">
            Expected value
          </label>
          <input
            id="expected-value"
            name="expected-value"
            type="text"
            className="dnsc__form__input"
            value={expectedValue}
            onChange={onExpectedValueChange}
            spellCheck={false}
          />
        </div>
        <button type="submit" className="dnsc__button__primary dnsc__button__primary--spaceous">
          Add domain
        </button>
      </form>
      {nameError && <ErrorBar message={nameError} />}
    </div>
  )
}

export default Form
