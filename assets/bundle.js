// Small uncompressed ZIP for a handful of UTF-8 text files. Fixed ASCII names.
function setupBundle(entries) {
  const bodies = [], directory = []
  let offset = 0, size = 0
  const bytes = new TextEncoder()
  const word = n => [n & 255, n >>> 8 & 255]
  const dword = n => [...word(n), ...word(n >>> 16)]
  function crc32(data) {
    let crc = -1
    for (const value of data) {
      crc ^= value
      for (let bit=0;bit<8;bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    return ~crc
  }
  for (const [name, text] of entries) {
    const data = bytes.encode(text), filename = bytes.encode(name)
    const meta = [20,0, 0,0, 0,0, 0,0, 33,0, ...dword(crc32(data)),
      ...dword(data.length), ...dword(data.length), ...word(filename.length), 0,0]
    const local = Uint8Array.of(80,75,3,4,...meta,...filename)
    const central = Uint8Array.of(80,75,1,2,20,0,...meta,0,0,0,0,0,0,0,0,0,0,...dword(offset),...filename)
    bodies.push(local,data)
    directory.push(central)
    offset += local.length + data.length
    size += central.length
  }
  const count = word(entries.length)
  const end = Uint8Array.of(80,75,5,6,0,0,0,0,...count,...count,...dword(size),...dword(offset),0,0)
  return new Blob([...bodies,...directory,end],{type:'application/zip'})
}
