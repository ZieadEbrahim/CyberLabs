// One-off generator for the static Session 1 cheat-sheet PDF served from
// public/. Not run at build time - run manually (`npx tsx scripts/gen-cheatsheet.ts`)
// whenever the reference tables it mirrors change, and commit the resulting PDF.
import PDFDocument from 'pdfkit'
import { createWriteStream } from 'node:fs'
import path from 'node:path'

const OUT = path.join(import.meta.dirname, '..', 'public', 'cyberlabs-session-1-cheatsheet.pdf')
const NET = '#3DDC97'
const INK = '#1A1E23'
const MUTED = '#6B7280'
const LINE = '#DCE1E7'

const doc = new PDFDocument({ size: 'A4', margins: { top: 50, bottom: 50, left: 50, right: 50 } })
doc.pipe(createWriteStream(OUT))

function h1(text: string) {
  doc.fillColor(INK).font('Helvetica-Bold').fontSize(20).text(text, { paragraphGap: 4 })
}
function h2(text: string) {
  doc.moveDown(0.8)
  doc.fillColor(NET).font('Helvetica-Bold').fontSize(13).text(text)
  doc.moveDown(0.3)
}
function table(headers: string[], rows: string[][], widths: number[]) {
  const startX = doc.x
  let y = doc.y
  doc.font('Helvetica-Bold').fontSize(9).fillColor(INK)
  let x = startX
  headers.forEach((hdr, i) => {
    doc.text(hdr, x, y, { width: widths[i] })
    x += widths[i]
  })
  y += 16
  doc.moveTo(startX, y - 4).lineTo(startX + widths.reduce((a, b) => a + b, 0), y - 4).strokeColor(LINE).stroke()
  doc.font('Helvetica').fontSize(9).fillColor(MUTED)
  rows.forEach((row) => {
    x = startX
    let rowHeight = 14
    row.forEach((cell, i) => {
      const h = doc.heightOfString(cell, { width: widths[i] })
      rowHeight = Math.max(rowHeight, h + 4)
    })
    row.forEach((cell, i) => {
      doc.text(cell, x, y, { width: widths[i] })
      x += widths[i]
    })
    y += rowHeight
  })
  doc.y = y + 6
}

h1('CyberLabs · Session 01 Cheat Sheet')
doc.font('Helvetica').fontSize(10).fillColor(MUTED).text('Introduction to Networking · quick reference for labs and engagements', { paragraphGap: 10 })

h2('OSI Model vs TCP/IP Model')
table(
  ['OSI layer', 'TCP/IP layer', 'Examples'],
  [
    ['7 — Application', 'Application', 'HTTP, DNS, TLS'],
    ['6 — Presentation', 'Application', 'TLS/SSL encryption'],
    ['5 — Session', 'Application', 'Session establishment'],
    ['4 — Transport', 'Transport', 'TCP, UDP'],
    ['3 — Network', 'Internet', 'IP, ICMP'],
    ['2 — Data Link', 'Network Access', 'Ethernet, Wi-Fi, ARP'],
    ['1 — Physical', 'Network Access', 'Cabling, radio signal'],
  ],
  [160, 130, 195],
)

h2('Ports & Common Services')
table(
  ['Port', 'Service', "What it's for"],
  [
    ['21', 'FTP', 'File transfer (unencrypted)'],
    ['22', 'SSH', 'Encrypted remote shell access'],
    ['23', 'Telnet', 'Remote shell access - unencrypted, obsolete'],
    ['25', 'SMTP', 'Sending email between mail servers'],
    ['53', 'DNS', 'Translates domain names to IP addresses'],
    ['67/68', 'DHCP', 'Automatic IP address assignment'],
    ['80', 'HTTP', 'Unencrypted web traffic'],
    ['443', 'HTTPS', 'Encrypted web traffic (HTTP + TLS)'],
    ['3389', 'RDP', 'Graphical remote access to Windows machines'],
  ],
  [60, 90, 335],
)

h2('Private IPv4 Ranges (RFC 1918)')
table(
  ['Range', 'Typical use'],
  [
    ['10.0.0.0 – 10.255.255.255', 'Large corporate networks'],
    ['172.16.0.0 – 172.31.255.255', 'Mid-size networks'],
    ['192.168.0.0 – 192.168.255.255', 'Home routers, small offices'],
  ],
  [220, 265],
)

h2('TCP 3-Way Handshake')
doc.font('Helvetica').fontSize(10).fillColor(MUTED).text('SYN → SYN-ACK → ACK — both sides confirm they can send and receive before any data moves.')

h2('DHCP DORA')
doc.font('Helvetica').fontSize(10).fillColor(MUTED).text('Discover → Offer → Request → Acknowledge — how a device gets an IP address automatically on a new network.')

doc.moveDown(1.2)
doc.font('Helvetica-Oblique').fontSize(8).fillColor(MUTED).text('CyberLabs · 0xnull.site · Session 01: Introduction to Networking', { align: 'center' })

doc.end()
console.log('Wrote', OUT)
