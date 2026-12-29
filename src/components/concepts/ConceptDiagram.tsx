import React from 'react';

interface ConceptDiagramProps {
  conceptId: string;
}

const DIAGRAM_META: Record<string, { title: string; caption: string }> = {
  'transmission-control-protocol': {
    title: 'TCP Three-Way Handshake (RFC 9293)',
    caption: 'Client and server synchronize initial sequence numbers before sending ordered bytes.',
  },
  'domain-name-system': {
    title: 'Hierarchical DNS Resolution Flow (RFC 1035)',
    caption: 'A recursive resolver queries root, TLD, and authoritative servers and caches results per TTL.',
  },
  'transport-layer-security': {
    title: 'TLS 1.3 One-Round-Trip Handshake (RFC 8446)',
    caption: 'Ephemeral key shares establish forward-secret encryption before HTTP payloads travel.',
  },
  backpropagation: {
    title: 'Forward Pass & Reverse Gradient Flow',
    caption: 'Predictions flow forward to compute error loss; gradients propagate backward via the chain rule.',
  },
  'transformer-architecture': {
    title: 'Scaled Dot-Product Self-Attention Block',
    caption: 'Queries, keys, and values let every token weigh context from every other token in parallel.',
  },
  'supply-and-demand': {
    title: 'Competitive Market Equilibrium',
    caption: 'Equilibrium price forms where quantity demanded equals quantity supplied.',
  },
  'dna-double-helix': {
    title: 'Complementary DNA Base Pairing Schematic',
    caption: 'Antiparallel sugar-phosphate strands pair Adenine–Thymine and Cytosine–Guanine.',
  },
};

export const ConceptDiagram: React.FC<ConceptDiagramProps> = ({ conceptId }) => {
  const meta = DIAGRAM_META[conceptId];
  if (!meta) return null;

  return (
    <figure className="surface-card stack-3" style={{ marginTop: '1.5rem' }}>
      <figcaption className="row-between" style={{ flexWrap: 'wrap' }}>
        <span className="mono-meta" style={{ color: 'var(--secondary)' }}>
          Original Schematic · {meta.title}
        </span>
      </figcaption>

      <div className="media-frame" style={{ background: 'var(--bg)', padding: '0.75rem' }}>
        {conceptId === 'transmission-control-protocol' && (
          <svg viewBox="0 0 600 210" role="img" aria-label={meta.title}>
            <line x1="120" y1="36" x2="120" y2="195" stroke="#65A9E8" strokeWidth="2" />
            <line x1="480" y1="36" x2="480" y2="195" stroke="#58BDAE" strokeWidth="2" />
            <text x="120" y="24" fill="#F3F2FA" fontSize="13" fontWeight="600" textAnchor="middle">Client</text>
            <text x="480" y="24" fill="#F3F2FA" fontSize="13" fontWeight="600" textAnchor="middle">Server</text>
            <path d="M126 60 L470 90" stroke="#9185F7" strokeWidth="2.2" markerEnd="url(#kvArrow)" />
            <text x="300" y="64" fill="#E4E6F2" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">1. SYN (seq=x)</text>
            <path d="M474 106 L130 136" stroke="#B2A9FF" strokeWidth="2.2" markerEnd="url(#kvArrow)" />
            <text x="300" y="114" fill="#E4E6F2" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">2. SYN-ACK (seq=y, ack=x+1)</text>
            <path d="M126 150 L470 180" stroke="#62C6A5" strokeWidth="2.2" markerEnd="url(#kvArrowG)" />
            <text x="300" y="160" fill="#62C6A5" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">3. ACK (ack=y+1) → Stream Open</text>
            <defs>
              <marker id="kvArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#B2A9FF" />
              </marker>
              <marker id="kvArrowG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#62C6A5" />
              </marker>
            </defs>
          </svg>
        )}

        {conceptId === 'domain-name-system' && (
          <svg viewBox="0 0 640 160" role="img" aria-label={meta.title}>
            {[
              { x: 20, label: 'Browser', sub: 'example.org', c: '#65A9E8' },
              { x: 148, label: 'Resolver', sub: 'Cache / TTL', c: '#9185F7' },
              { x: 276, label: 'Root (.)', sub: 'Delegates TLD', c: '#D8B477' },
              { x: 404, label: 'TLD (.org)', sub: 'Delegates NS', c: '#58BDAE' },
              { x: 532, label: 'Authoritative', sub: 'A / AAAA IP', c: '#62C6A5' },
            ].map((b, i) => (
              <g key={b.label}>
                <rect x={b.x} y="42" width="98" height="66" rx="10" fill="#121622" stroke={b.c} strokeWidth="1.6" />
                <text x={b.x + 49} y="70" fill="#F3F2FA" fontSize="11.5" fontWeight="600" textAnchor="middle">{b.label}</text>
                <text x={b.x + 49} y="90" fill="#9298AA" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">{b.sub}</text>
                {i < 4 && (
                  <path d={`M${b.x + 100} 75 L${b.x + 126} 75`} stroke="#B2A9FF" strokeWidth="1.8" />
                )}
              </g>
            ))}
          </svg>
        )}

        {conceptId === 'transport-layer-security' && (
          <svg viewBox="0 0 600 205" role="img" aria-label={meta.title}>
            <line x1="120" y1="36" x2="120" y2="190" stroke="#65A9E8" strokeWidth="2" />
            <line x1="480" y1="36" x2="480" y2="190" stroke="#58BDAE" strokeWidth="2" />
            <text x="120" y="24" fill="#F3F2FA" fontSize="13" fontWeight="600" textAnchor="middle">Client</text>
            <text x="480" y="24" fill="#F3F2FA" fontSize="13" fontWeight="600" textAnchor="middle">Server</text>
            <path d="M126 58 L474 84" stroke="#9185F7" strokeWidth="2.2" />
            <text x="300" y="60" fill="#E4E6F2" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">ClientHello + Key Share (1-RTT)</text>
            <path d="M474 102 L126 128" stroke="#B2A9FF" strokeWidth="2.2" />
            <text x="300" y="109" fill="#E4E6F2" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">ServerHello + Certificate + Verify</text>
            <rect x="148" y="148" width="304" height="32" rx="8" fill="rgba(98,198,165,0.14)" stroke="#62C6A5" />
            <text x="300" y="169" fill="#62C6A5" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">Encrypted HTTP / App Traffic</text>
          </svg>
        )}

        {conceptId === 'backpropagation' && (
          <svg viewBox="0 0 640 165" role="img" aria-label={meta.title}>
            {[
              { x: 30, label: 'Input x', c: '#65A9E8' },
              { x: 175, label: 'Layer 1', c: '#9185F7' },
              { x: 320, label: 'Layer 2', c: '#9185F7' },
              { x: 465, label: 'Loss L(ŷ, y)', c: '#E47E91' },
            ].map((n, i) => (
              <g key={n.label}>
                <rect x={n.x} y="54" width="115" height="54" rx="10" fill="#121622" stroke={n.c} strokeWidth="1.6" />
                <text x={n.x + 57} y="85" fill="#F3F2FA" fontSize="12" fontWeight="600" textAnchor="middle">{n.label}</text>
                {i < 3 && (
                  <>
                    <path d={`M${n.x + 117} 68 L${n.x + 143} 68`} stroke="#62C6A5" strokeWidth="2" />
                    <path d={`M${n.x + 143} 94 L${n.x + 117} 94`} stroke="#E47E91" strokeWidth="2" strokeDasharray="4 3" />
                  </>
                )}
              </g>
            ))}
            <text x="320" y="30" fill="#62C6A5" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">→ Forward Pass (compute activations)</text>
            <text x="320" y="142" fill="#E47E91" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">← Backward Pass (∂L/∂w via chain rule)</text>
          </svg>
        )}

        {conceptId === 'transformer-architecture' && (
          <svg viewBox="0 0 640 185" role="img" aria-label={meta.title}>
            <rect x="20" y="64" width="106" height="54" rx="10" fill="#121622" stroke="#65A9E8" />
            <text x="73" y="88" fill="#F3F2FA" fontSize="11" fontWeight="600" textAnchor="middle">Tokens +</text>
            <text x="73" y="104" fill="#9298AA" fontSize="10" textAnchor="middle">Pos. Encoding</text>

            <rect x="160" y="22" width="66" height="36" rx="8" fill="#1A2030" stroke="#9185F7" />
            <text x="193" y="45" fill="#F3F2FA" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">Q</text>
            <rect x="160" y="73" width="66" height="36" rx="8" fill="#1A2030" stroke="#9185F7" />
            <text x="193" y="96" fill="#F3F2FA" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">K</text>
            <rect x="160" y="124" width="66" height="36" rx="8" fill="#1A2030" stroke="#9185F7" />
            <text x="193" y="147" fill="#F3F2FA" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">V</text>

            <path d="M126 91 L160 40 M126 91 L160 91 M126 91 L160 142" stroke="#4B5775" strokeWidth="1.5" />

            <rect x="262" y="50" width="150" height="82" rx="12" fill="#121622" stroke="#58BDAE" strokeWidth="1.8" />
            <text x="337" y="83" fill="#F3F2FA" fontSize="11.5" fontWeight="600" textAnchor="middle">Multi-Head</text>
            <text x="337" y="100" fill="#58BDAE" fontSize="10" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">softmax(QKᵀ/√d)V</text>
            <path d="M226 40 L262 72 M226 91 L262 91 M226 142 L262 110" stroke="#B2A9FF" strokeWidth="1.5" />

            <rect x="448" y="64" width="102" height="54" rx="10" fill="#121622" stroke="#9185F7" />
            <text x="499" y="88" fill="#F3F2FA" fontSize="11" fontWeight="600" textAnchor="middle">Add &amp; Norm</text>
            <text x="499" y="104" fill="#9298AA" fontSize="10" textAnchor="middle">+ Feedforward</text>
            <path d="M412 91 L448 91" stroke="#62C6A5" strokeWidth="2" />

            <path d="M550 91 L615 91" stroke="#62C6A5" strokeWidth="2" />
            <text x="588" y="80" fill="#62C6A5" fontSize="10" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">Output</text>
          </svg>
        )}

        {conceptId === 'supply-and-demand' && (
          <svg viewBox="0 0 560 220" role="img" aria-label={meta.title}>
            <line x1="80" y1="26" x2="80" y2="184" stroke="#9298AA" strokeWidth="1.6" />
            <line x1="80" y1="184" x2="500" y2="184" stroke="#9298AA" strokeWidth="1.6" />
            <text x="42" y="108" fill="#9298AA" fontSize="11" transform="rotate(-90 42 108)" textAnchor="middle">Price (P)</text>
            <text x="290" y="208" fill="#9298AA" fontSize="11" textAnchor="middle">Quantity (Q)</text>
            <line x1="120" y1="42" x2="460" y2="168" stroke="#65A9E8" strokeWidth="2.4" />
            <text x="466" y="170" fill="#65A9E8" fontSize="11.5" fontWeight="600">Demand</text>
            <line x1="120" y1="168" x2="460" y2="42" stroke="#62C6A5" strokeWidth="2.4" />
            <text x="466" y="46" fill="#62C6A5" fontSize="11.5" fontWeight="600">Supply</text>
            <line x1="290" y1="105" x2="290" y2="184" stroke="#D8B477" strokeDasharray="4 4" />
            <line x1="80" y1="105" x2="290" y2="105" stroke="#D8B477" strokeDasharray="4 4" />
            <circle cx="290" cy="105" r="6" fill="#D8B477" />
            <text x="290" y="88" fill="#F3F2FA" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">Equilibrium (P*, Q*)</text>
          </svg>
        )}

        {conceptId === 'dna-double-helix' && (
          <svg viewBox="0 0 600 160" role="img" aria-label={meta.title}>
            <line x1="40" y1="36" x2="560" y2="36" stroke="#69BFA0" strokeWidth="4" strokeLinecap="round" />
            <line x1="40" y1="124" x2="560" y2="124" stroke="#65A9E8" strokeWidth="4" strokeLinecap="round" />
            <text x="24" y="40" fill="#69BFA0" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">5′</text>
            <text x="576" y="40" fill="#69BFA0" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">3′</text>
            <text x="24" y="128" fill="#65A9E8" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">3′</text>
            <text x="576" y="128" fill="#65A9E8" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">5′</text>
            {[
              { x: 100, top: 'A', bot: 'T', c: '#9185F7' },
              { x: 180, top: 'T', bot: 'A', c: '#9185F7' },
              { x: 260, top: 'C', bot: 'G', c: '#D8B477' },
              { x: 340, top: 'G', bot: 'C', c: '#D8B477' },
              { x: 420, top: 'A', bot: 'T', c: '#9185F7' },
              { x: 500, top: 'C', bot: 'G', c: '#D8B477' },
            ].map((p) => (
              <g key={p.x}>
                <line x1={p.x} y1="40" x2={p.x} y2="120" stroke={p.c} strokeWidth="2" strokeDasharray="3 3" />
                <circle cx={p.x} cy="56" r="13" fill="#121622" stroke={p.c} />
                <text x={p.x} y="60" fill="#F3F2FA" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">{p.top}</text>
                <circle cx={p.x} cy="104" r="13" fill="#121622" stroke={p.c} />
                <text x={p.x} y="108" fill="#F3F2FA" fontSize="11" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">{p.bot}</text>
              </g>
            ))}
          </svg>
        )}
      </div>

      <p className="muted-text" style={{ fontSize: '0.84rem' }}>{meta.caption}</p>
    </figure>
  );
};
