export function DeterministicPipelineRecoveryFigure() {
  return (
    <figure className="article-wide not-prose">
      <svg viewBox="0 0 360 428" role="img" aria-labelledby="recovery-title recovery-desc" className="mx-auto block h-auto w-full max-w-[560px]">
      <title id="recovery-title">A recoverable local stage lifecycle</title>
      <desc id="recovery-desc">A stage computes its identity and reuses a valid cached artifact when available. Otherwise it builds a temporary file, validates it, publishes it atomically, and records the checksum in the ledger. A crash between publishing and committing the ledger may leave an unrecorded file; the next run rebuilds or reconciles it.</desc>
      <defs>
      <marker id="recovery-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M0 0 L8 4 L0 8 Z" fill="var(--brand)"/>
      </marker>
      <marker id="recovery-n" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M0 0 L8 4 L0 8 Z" fill="currentColor"/>
      </marker>
      </defs>
      <rect x="16" y="12" width="205" height="40" rx="9" fill="currentColor" fillOpacity="0.075" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.3"/>
      <text x="118.5" y="37" fontSize="13" fontWeight="650" textAnchor="middle" fill="currentColor">Compute stage identity</text>
      <polyline points="118,52 118,70" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#recovery-n)"/>
      <rect x="16" y="70" width="205" height="55" rx="9" fill="currentColor" fillOpacity="0.075" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.3"/>
      <text x="118.5" y="91" fontSize="13" fontWeight="650" textAnchor="middle" fill="currentColor">Valid cached artifact?</text>
      <text x="118.5" y="109" fontSize="11.5" fontWeight="400" textAnchor="middle" fill="currentColor" opacity="0.82">Ledger + file + checks</text>
      <polyline points="221,97 248,97" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#recovery-n)"/>
      <text x="234" y="87" fontSize="10" fontWeight="600" textAnchor="middle" fill="currentColor">Yes</text>
      <rect x="248" y="78" width="96" height="39" rx="9" fill="var(--brand)" fillOpacity="0.075" stroke="var(--brand)" strokeOpacity="0.85" strokeWidth="1.3"/>
      <text x="296" y="102" fontSize="13" fontWeight="650" textAnchor="middle" fill="currentColor">Reuse</text>
      <polyline points="118,125 118,155" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#recovery-n)"/>
      <text x="131" y="144" fontSize="10.5" fontWeight="600" textAnchor="start" fill="currentColor">No</text>
      <rect x="16" y="155" width="205" height="40" rx="9" fill="currentColor" fillOpacity="0.075" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.3"/>
      <text x="118.5" y="180" fontSize="13" fontWeight="650" textAnchor="middle" fill="currentColor">Build temporary file</text>
      <polyline points="118,195 118,212" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#recovery-n)"/>
      <rect x="16" y="212" width="205" height="54" rx="9" fill="currentColor" fillOpacity="0.075" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.3"/>
      <text x="118.5" y="233" fontSize="13" fontWeight="650" textAnchor="middle" fill="currentColor">Validate output</text>
      <text x="118.5" y="251" fontSize="11.5" fontWeight="400" textAnchor="middle" fill="currentColor" opacity="0.82">Invalid → stop</text>
      <polyline points="118,266 118,284" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#recovery-n)"/>
      <rect x="16" y="284" width="205" height="40" rx="9" fill="var(--brand)" fillOpacity="0.075" stroke="var(--brand)" strokeOpacity="0.85" strokeWidth="1.3"/>
      <text x="118.5" y="309" fontSize="13" fontWeight="650" textAnchor="middle" fill="currentColor">Publish file atomically</text>
      <polyline points="118,324 118,372" fill="none" stroke="var(--brand)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#recovery-a)"/>
      <rect x="16" y="372" width="205" height="42" rx="9" fill="currentColor" fillOpacity="0.075" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.3"/>
      <text x="118.5" y="397" fontSize="13" fontWeight="650" textAnchor="middle" fill="currentColor">Commit ledger record</text>
      <path d="M118 348 H238" stroke="var(--brand)" strokeWidth="1.6" strokeDasharray="4 3" fill="none"/>
      <rect x="238" y="320" width="106" height="65" rx="9" fill="var(--brand)" fillOpacity="0.075" stroke="var(--brand)" strokeOpacity="0.85" strokeWidth="1.3"/>
      <text x="291" y="338" fontSize="11.7" fontWeight="650" textAnchor="middle" fill="currentColor">Crash window</text>
      <text x="291" y="354" fontSize="11" fontWeight="500" textAnchor="middle" fill="currentColor">Next run:</text>
      <text x="291" y="370" fontSize="10.2" fontWeight="400" textAnchor="middle" fill="currentColor">rebuild / reconcile</text>
      </svg>
      <figcaption>The gap between publishing the file and committing the ledger record is the failure window the next run has to handle.</figcaption>
    </figure>
  )
}
