export function DeterministicPipelineBoundaryFigure() {
  return (
    <figure className="article-wide not-prose">
      <svg viewBox="0 0 360 428" role="img" aria-labelledby="boundary-title boundary-desc" className="mx-auto block h-auto w-full max-w-[560px]">
      <title id="boundary-title">From exploration to an explicit execution contract</title>
      <desc id="boundary-desc">AI-assisted exploration defines a stable contract for a local pipeline. The pipeline discovers assets, transforms them and verifies output. Uncertain findings go to AI or human review, and reviewed changes return to execution before verification.</desc>
      <defs>
      <marker id="boundary-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M0 0 L8 4 L0 8 Z" fill="var(--brand)"/>
      </marker>
      <marker id="boundary-n" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M0 0 L8 4 L0 8 Z" fill="currentColor"/>
      </marker>
      </defs>
      <rect x="16" y="12" width="328" height="61" rx="9" fill="currentColor" fillOpacity="0.075" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.3"/>
      <text x="180" y="35" fontSize="15" fontWeight="650" textAnchor="middle" fill="currentColor">AI-assisted exploration</text>
      <text x="180" y="54" fontSize="12" fontWeight="400" textAnchor="middle" fill="currentColor" opacity="0.82">Discover and define the contract</text>
      <polyline points="180,73 180,101" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#boundary-n)"/>
      <rect x="16" y="101" width="328" height="47" rx="9" fill="var(--brand)" fillOpacity="0.075" stroke="var(--brand)" strokeOpacity="0.85" strokeWidth="1.3"/>
      <text x="180" y="121" fontSize="14" fontWeight="650" textAnchor="middle" fill="currentColor">Stable execution contract</text>
      <text x="180" y="136" fontSize="11" fontWeight="400" textAnchor="middle" fill="currentColor" opacity="0.85">Inputs · operations · checks</text>
      <polyline points="109,148 109,177" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#boundary-n)"/>
      <rect x="16" y="177" width="186" height="164" rx="9" fill="currentColor" fillOpacity="0.075" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.3"/>
      <text x="109" y="198" fontSize="11" fontWeight="700" textAnchor="middle" fill="currentColor">LOCAL PIPELINE</text>
      <rect x="28" y="209" width="162" height="28" rx="9" fill="currentColor" fillOpacity="0.075" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.3"/>
      <text x="109" y="227" fontSize="12" fontWeight="550" textAnchor="middle" fill="currentColor">Discover / fingerprint</text>
      <polyline points="109,237 109,248" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#boundary-n)"/>
      <rect x="28" y="248" width="162" height="28" rx="9" fill="currentColor" fillOpacity="0.075" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.3"/>
      <text x="109" y="266" fontSize="12" fontWeight="550" textAnchor="middle" fill="currentColor">Transform / render</text>
      <polyline points="109,276 109,287" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#boundary-n)"/>
      <rect x="28" y="287" width="162" height="32" rx="9" fill="currentColor" fillOpacity="0.075" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.3"/>
      <text x="109" y="307" fontSize="12" fontWeight="650" textAnchor="middle" fill="currentColor">Verify output</text>
      <polyline points="190,303 218,303 218,267 230,267" fill="none" stroke="var(--brand)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="5 4" markerEnd="url(#boundary-a)"/>
      <rect x="230" y="235" width="114" height="64" rx="9" fill="var(--brand)" fillOpacity="0.075" stroke="var(--brand)" strokeOpacity="0.85" strokeWidth="1.3"/>
      <text x="287" y="253" fontSize="12" fontWeight="650" textAnchor="middle" fill="currentColor">Uncertain</text>
      <text x="287" y="268" fontSize="12" fontWeight="650" textAnchor="middle" fill="currentColor">finding</text>
      <text x="287" y="285" fontSize="10.7" fontWeight="500" textAnchor="middle" fill="currentColor">AI / human review</text>
      <polyline points="287,235 287,194 215,194 215,262 190,262" fill="none" stroke="var(--brand)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="5 4" markerEnd="url(#boundary-a)"/>
      <text x="283" y="187" fontSize="10.5" fontWeight="500" textAnchor="middle" fill="currentColor">Reviewed change</text>
      <polyline points="109,319 109,361" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#boundary-n)"/>
      <rect x="16" y="361" width="186" height="53" rx="9" fill="currentColor" fillOpacity="0.075" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.3"/>
      <text x="109" y="382" fontSize="13" fontWeight="650" textAnchor="middle" fill="currentColor">Artifact + evidence</text>
      <text x="109" y="399" fontSize="11" fontWeight="400" textAnchor="middle" fill="currentColor" opacity="0.82">Normal path</text>
      <text x="230" y="351" fontSize="11" fontWeight="600" textAnchor="start" fill="currentColor">Exception path</text>
      <text x="230" y="367" fontSize="10.3" fontWeight="400" textAnchor="start" fill="currentColor" opacity="0.82">Re-enters validation</text>
      </svg>
      <figcaption>The normal path runs without a model call. Uncertain findings leave it and re-enter through the same checks.</figcaption>
    </figure>
  )
}
