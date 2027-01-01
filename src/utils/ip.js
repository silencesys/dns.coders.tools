const IPV4 = /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?!$)|$)){4}$/

// Returns the canonical form of an IPv4 or IPv6 address, or null when the
// value is not an IP address.
export function normalizeIp (value) {
  const ip = value.trim()

  if (IPV4.test(ip)) return ip

  if (ip.includes(':') && /^[0-9a-f:.]+$/i.test(ip)) {
    try {
      // The URL parser validates and compresses IPv6 addresses for us
      return new URL(`http://[${ip}]`).hostname.slice(1, -1)
    } catch (e) {
      return null
    }
  }

  return null
}

// Builds the name under which PTR records of the (normalized) IP are stored:
// 192.0.2.1 -> 1.2.0.192.in-addr.arpa
// 2001:db8::1 -> 1.0.0.0 (...) 8.b.d.0.1.0.0.2.ip6.arpa
export function toReverseName (ip) {
  if (!ip.includes(':')) {
    return `${ip.split('.').reverse().join('.')}.in-addr.arpa`
  }

  const [head, tail = ''] = ip.split('::')
  const headGroups = head.split(':').filter(Boolean)
  const tailGroups = tail.split(':').filter(Boolean)
  const zeros = Array(8 - headGroups.length - tailGroups.length).fill('0')
  const digits = [...headGroups, ...zeros, ...tailGroups]
    .map(group => group.padStart(4, '0'))
    .join('')

  return `${digits.split('').reverse().join('.')}.ip6.arpa`
}

// DNS returns fully qualified names (one.one.one.one.), people write them
// without the trailing dot.
export function normalizeHostname (value) {
  return value.trim().toLowerCase().replace(/\.$/, '')
}
