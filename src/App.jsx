import React, { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

// Store
import { useDispatch, useSelector } from 'react-redux'
import { domainKey, remove } from './store/domainSlice'
import { checkDomain } from './store/checkSlice'

// App
import Header from './components/Header'
import Form from './components/Form'
import Toolbar from './components/Toolbar'
import DomainTab from './components/DomainTab'
import RemoveDialog from './components/RemoveDialog'
import Footer from './components/Footer'

function App() {
  const dispatch = useDispatch()
  const domains = useSelector(state => state.domains.domains)
  const [selectedKeys, setSelectedKeys] = useState([])
  const [toRemove, setToRemove] = useState([])
  const grid = useRef(null)

  const selected = domains.filter(domain => selectedKeys.includes(domainKey(domain)))

  // Saved domains that have no records yet
  useEffect(() => {
    domains
      .filter(domain => !domain.cloudflare?.length)
      .forEach(domain => dispatch(checkDomain(domain)))
  }, [])

  const toggle = key => {
    setSelectedKeys(keys => keys.includes(key) ? keys.filter(item => item !== key) : [...keys, key])
  }

  const toggleAll = () => {
    setSelectedKeys(selected.length === domains.length ? [] : domains.map(domainKey))
  }

  const removeConfirmed = () => {
    const removedKeys = toRemove.map(domainKey)
    flushSync(() => {
      dispatch(remove(toRemove))
      setSelectedKeys(keys => keys.filter(key => !removedKeys.includes(key)))
      setToRemove([])
    })
    // The button that opened the dialog is gone, keep the focus in the list
    grid.current.focus()
  }

  return (
    <React.Fragment>
      <Header />
      <main className="dnsc__main">
        <Form />
        {domains.length > 0 && (
          <Toolbar
            total={domains.length}
            selected={selected.length}
            onToggleAll={toggleAll}
            onUpdate={() => selected.forEach(domain => dispatch(checkDomain(domain)))}
            onRemove={() => setToRemove(selected)}
          />
        )}
        <div className="dnsc__domain-grid" ref={grid} tabIndex={-1}>
          {domains.map(domain => {
            const key = domainKey(domain)
            return (
              <DomainTab
                key={key}
                domain={domain}
                selected={selectedKeys.includes(key)}
                onSelect={() => toggle(key)}
                onRemove={() => setToRemove([domain])}
              />
            )
          })}
        </div>
        <p className="dnsc__paragraph">
          This website uses Cloudflare's DNS API to check whether your DNS records were updated. This means that the status displayed here may not represent current state of DNS propagation with your DNS server.
        </p>
        <p className="dnsc__paragraph">
          When you enter an IP address, its reverse DNS (PTR) records are checked. These are set by the owner of the IP address, so they may not list every domain hosted there.
        </p>
      </main>
      <Footer />
      {toRemove.length > 0 && (
        <RemoveDialog domains={toRemove} onConfirm={removeConfirmed} onCancel={() => setToRemove([])} />
      )}
    </React.Fragment>
  )
}

export default App
