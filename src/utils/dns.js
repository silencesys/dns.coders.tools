import axios from 'axios'
import { normalizeIp, normalizeHostname, toReverseName } from './ip'

// Numeric code of PTR records in DNS responses
const PTR_RECORD = 12

// Asks Cloudflare for records of the domain or IP address and returns their
// values. Throws an error with user friendly message when the lookup fails.
export async function lookup (name, type) {
  const ip = normalizeIp(name)
  let data

  try {
    const response = await axios.get('https://cloudflare-dns.com/dns-query', {
      params: { name: ip ? toReverseName(ip) : name, type },
      headers: {
        accept: 'application/dns-json'
      }
    })
    data = response.data
  } catch (error) {
    if (error.response?.status === 400) {
      throw new Error(`Cloudflare can't look up ${type} records for this name`)
    }
    throw new Error("Cloudflare DNS can't be reached, try to update it again")
  }

  // Anything else than NOERROR (0) and NXDOMAIN (3) is a failed lookup, not
  // a missing record
  if (![0, 3].includes(data.Status)) {
    throw new Error('DNS lookup failed, try to update it again')
  }

  if (type === 'PTR') {
    // Skip CNAMEs of delegated reverse zones and never fall back to Authority,
    // its SOA record would look like a domain of the IP
    return (data.Answer || [])
      .filter(answer => answer.type === PTR_RECORD)
      .map(answer => normalizeHostname(answer.data))
  }

  return (data.Answer || data.Authority || []).map(answer => answer.data)
}
