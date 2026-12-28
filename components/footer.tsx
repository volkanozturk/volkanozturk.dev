import { CloudSun } from 'lucide-react'
import { DutchTime } from './dutch-time'

export function Footer() {
  return (
    <footer className="site-footer content-frame">
      <div className="footer-inner">
        <p>© {new Date().getFullYear()} Volkan Öztürk</p>
        <span className="local-time">
          The Netherlands <DutchTime />
          <a href="https://www.knmi.nl/nederland-nu/weer/verwachtingen"
            aria-label="Dutch weather forecast at KNMI" title="Dutch weather forecast">
            <CloudSun size={18} aria-hidden />
          </a>
        </span>
      </div>
    </footer>
  )
}
