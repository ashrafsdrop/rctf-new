<script lang="ts">
  import Markdown from '$lib/components/markdown.svelte'
  import type { PageProps } from './$types'

  const { data }: PageProps = $props()

  const registrationOpen = $derived(
    data.clientConfig.registrationsEnabled !== false
  )
  const divisions = $derived(Object.entries(data.clientConfig.divisions))
  const durationHours = $derived(
    Math.max(
      0,
      Math.round(
        (data.clientConfig.endTime - data.clientConfig.startTime) / 3_600_000
      )
    )
  )
  const formatDate = (timestamp: number) =>
    new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(timestamp)
  const eventWindow = $derived(
    `${formatDate(data.clientConfig.startTime)} - ${formatDate(data.clientConfig.endTime)}`
  )
  const homeContent = $derived(
    data.clientConfig.homeContent.replaceAll('\uFFFD', '\u00b7')
  )
</script>

<home-page>
  <div class="ambient-glow" aria-hidden="true"></div>
  <div class="page-wrap">
    <section class="hero" aria-label="CTF introduction">
      <div class="hero-copy">
        <p class="eyebrow">
          <span class="status-light"></span>
          FIELD BRIEF / {data.clientConfig.ctfName}
        </p>

        <div class="home-copy">
          <Markdown content={homeContent} />
        </div>

        <div class="hero-actions">
          <a
            class="action action-primary"
            href={registrationOpen ? '/register' : '/challenges'}
          >
            {registrationOpen ? 'Enter the competition' : 'Explore challenges'}
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 10h11m-5-5 5 5-5 5" />
            </svg>
          </a>
          <a class="action action-secondary" href="/scores">
            View scoreboard
          </a>
        </div>

        <p class="hero-note">
          {registrationOpen
            ? 'Registration is open. Find your first flag.'
            : 'Registration is closed. The challenge board is still open.'}
        </p>
      </div>

      <figure
        class="robot-panel"
        aria-label="Original robot mascot illustration"
      >
        <div class="panel-topline">
          <span><i></i> FIELD UNIT / 01</span>
          <span>ONLINE</span>
        </div>
        <div class="robot-scene">
          <div class="orbit orbit-one"></div>
          <div class="orbit orbit-two"></div>
          <div class="scene-crosshair crosshair-top"></div>
          <div class="scene-crosshair crosshair-bottom"></div>
          <svg
            class="robot robot-float"
            viewBox="0 0 320 400"
            role="img"
            aria-label="Original IUBAT signal robot"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="robot-shell" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stop-color="#213436" />
                <stop offset="1" stop-color="#101b20" />
              </linearGradient>
              <linearGradient id="robot-plate" x1="0" x2="0.9" y1="0" y2="1">
                <stop offset="0" stop-color="#38504c" />
                <stop offset="1" stop-color="#172522" />
              </linearGradient>
              <filter
                id="robot-eye-glow"
                x="-100%"
                y="-100%"
                width="300%"
                height="300%"
              >
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <ellipse
              cx="160"
              cy="370"
              rx="76"
              ry="15"
              fill="var(--cyan-9)"
              opacity=".14"
            />
            <g
              fill="url(#robot-shell)"
              stroke="var(--cyan-9)"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="4"
            >
              <path d="M143 52V34m34 18V34" />
              <circle cx="143" cy="28" r="6" fill="var(--lime-9)" />
              <circle cx="177" cy="28" r="6" fill="var(--cyan-9)" />
              <rect x="105" y="52" width="110" height="88" rx="32" />
              <rect
                x="118"
                y="66"
                width="84"
                height="59"
                rx="22"
                fill="url(#robot-plate)"
              />
              <path d="M134 142v18m52-18v18" stroke-width="12" />
              <path d="M111 171q49-29 98 0l17 96q-66 37-132 0z" />
              <path
                d="m124 180 36 18 36-18 12 70q-48 24-96 0z"
                fill="url(#robot-plate)"
              />
              <path
                d="M101 179 78 203l-7 54m148-78 27 20 17-37"
                fill="none"
                stroke-width="17"
              />
              <circle cx="78" cy="203" r="12" />
              <circle cx="71" cy="257" r="11" />
              <circle cx="246" cy="199" r="12" />
              <circle cx="263" cy="162" r="11" />
              <path
                d="m60 263 11 8 12-9m165-107 8-15 13 5"
                fill="none"
                stroke-width="5"
              />
              <path
                d="m126 272-8 43-16 31m92-74 8 43 17 31"
                fill="none"
                stroke-width="21"
              />
              <circle cx="118" cy="314" r="12" />
              <circle cx="210" cy="314" r="12" />
              <path
                d="m102 346-8 13q-4 9 6 11h30q8-2 2-10l-12-14m100 0 12 14q6 8-2 10h-30q-10-2-6-11l8-13"
              />
              <path
                d="M128 91h16m32 0h16"
                stroke="var(--lime-9)"
                stroke-width="3"
                opacity=".55"
              />
              <path d="M153 117q7 5 14 0" fill="none" stroke-width="3" />
            </g>
            <ellipse
              class="robot-eye"
              cx="141"
              cy="96"
              rx="8"
              ry="11"
              fill="var(--lime-9)"
              filter="url(#robot-eye-glow)"
            />
            <ellipse
              class="robot-eye"
              cx="179"
              cy="96"
              rx="8"
              ry="11"
              fill="var(--lime-9)"
              filter="url(#robot-eye-glow)"
            />
            <rect
              x="147"
              y="211"
              width="26"
              height="32"
              rx="6"
              fill="var(--lime-9)"
              opacity=".85"
            />
            <path
              d="M153 220h14m-14 7h14m-14 7h9"
              stroke="#101b20"
              stroke-linecap="round"
              stroke-width="2"
            />
          </svg>
          <span class="scene-coordinate coordinate-left">23.8 N</span>
          <span class="scene-coordinate coordinate-right">90.4 E</span>
          <div class="hud-chip hud-chip-top">
            <span>TRACE STATUS</span>
            <strong><i></i> ACTIVE</strong>
          </div>
          <div class="hud-chip hud-chip-bottom">
            <span>PACKET / 06</span>
            <strong>FLAG SIGNAL DETECTED</strong>
          </div>
        </div>
        <div class="panel-bottomline">
          <span>SCAN / ANALYZE / SOLVE</span>
          <span class="signal-bars"><i></i><i></i><i></i><i></i></span>
        </div>
      </figure>
    </section>

    <div class="signal-ticker" aria-hidden="true">
      <div class="ticker-track">
        <div class="ticker-set">
          <span>TRACE THE UNKNOWN</span><i></i>
          <span>BREAK THE PATTERN</span><i></i>
          <span>FOLLOW THE SIGNAL</span><i></i>
          <span>CAPTURE THE FLAG</span><i></i>
        </div>
        <div class="ticker-set">
          <span>TRACE THE UNKNOWN</span><i></i>
          <span>BREAK THE PATTERN</span><i></i>
          <span>FOLLOW THE SIGNAL</span><i></i>
          <span>CAPTURE THE FLAG</span><i></i>
        </div>
      </div>
    </div>

    <section
      class="event-strip"
      aria-label="Competition details"
      data-scroll-reveal
    >
      <div class="event-detail">
        <span class="detail-label">EVENT WINDOW / UTC</span>
        <strong>{eventWindow}</strong>
      </div>
      <div class="event-detail">
        <span class="detail-label">RUN TIME</span>
        <strong>{durationHours} hours</strong>
      </div>
      {#if divisions.length > 0}
        <div class="event-detail">
          <span class="detail-label">DIVISIONS</span>
          <strong>{divisions.length} available</strong>
        </div>
      {/if}
    </section>

    <section
      class="next-moves"
      aria-labelledby="next-moves-title"
      data-scroll-reveal
    >
      <div class="section-heading" data-scroll-reveal>
        <div>
          <p class="eyebrow">YOUR NEXT MOVE / PLATFORM ACCESS</p>
          <h2 id="next-moves-title">Pick a direction.</h2>
        </div>
        <p class="section-summary">
          Every clue is a new path. Start exploring, keep an eye on the field,
          and follow the signal to the flag.
        </p>
      </div>

      <div class="route-grid">
        <a class="route-card" href="/challenges" data-scroll-reveal>
          <span class="route-index">01 / DISCOVER</span>
          <span class="route-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-13-4 16" />
            </svg>
          </span>
          <h3>Challenge board</h3>
          <p>
            Choose a problem, investigate the details, and start your solve.
          </p>
          <span class="route-link">Browse challenges <b>↗</b></span>
        </a>

        <a class="route-card" href="/scores" data-scroll-reveal>
          <span class="route-index">02 / TRACK</span>
          <span class="route-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M4 19V5m0 14h17M8 15l4-4 3 2 5-6" />
              <circle cx="20" cy="7" r="1.5" />
            </svg>
          </span>
          <h3>Live scoreboard</h3>
          <p>See how the standings change as teams uncover new flags.</p>
          <span class="route-link">View the scores <b>↗</b></span>
        </a>

        <a
          class="route-card route-card-accent"
          href={registrationOpen ? '/register' : '/challenges'}
          data-scroll-reveal
        >
          <span class="route-index">03 / TAKE PART</span>
          <span class="route-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="9" cy="8" r="4" />
              <path d="M2 21v-2a7 7 0 0 1 14 0v2m3-12v8m-4-4h8" />
            </svg>
          </span>
          <h3>{registrationOpen ? 'Join the CTF' : 'Keep exploring'}</h3>
          <p>
            {registrationOpen
              ? 'Create your account and get ready to chase the next signal.'
              : 'Registration is closed, but you can still explore the challenge board.'}
          </p>
          <span class="route-link">
            {registrationOpen ? 'Register now' : 'Browse challenges'} <b>↗</b>
          </span>
        </a>
      </div>
    </section>

    {#if divisions.length > 0}
      <section
        class="division-section"
        aria-labelledby="division-title"
        data-scroll-reveal
      >
        <div class="division-intro">
          <p class="eyebrow">COMPETITION TRACKS</p>
          <h2 id="division-title">Choose your division.</h2>
        </div>
        <div class="division-list">
          {#each divisions as [key, name] (key)}
            <div class="division-chip">
              <span>{name}</span>
              <code>{key}</code>
            </div>
          {/each}
        </div>
      </section>
    {/if}

    <section
      class="closing-cta"
      aria-labelledby="closing-title"
      data-scroll-reveal
    >
      <div class="closing-orbit" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <div class="closing-copy">
        <p class="eyebrow">TRANSMISSION END / YOUR MOVE</p>
        <h2 id="closing-title">The next flag<br />is yours.</h2>
        <p>
          Follow the clue, trust your instincts, and see where the signal leads.
        </p>
        <a
          class="action action-primary"
          href={registrationOpen ? '/register' : '/challenges'}
        >
          {registrationOpen ? 'Start your run' : 'Explore the board'}
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 10h11m-5-5 5 5-5 5" />
          </svg>
        </a>
      </div>
      <div class="closing-coordinate" aria-hidden="true">FLAG / NOT FOUND</div>
    </section>

    {#if data.clientConfig.sponsors.length > 0}
      <section
        class="sponsors-section"
        aria-labelledby="sponsors-title"
        data-scroll-reveal
      >
        <div class="section-heading sponsors-heading" data-scroll-reveal>
          <div>
            <p class="eyebrow">BACKED BY / COMMUNITY PARTNERS</p>
            <h2 id="sponsors-title">Signal boosters.</h2>
          </div>
        </div>
        <div class="sponsor-grid">
          {#each data.clientConfig.sponsors as sponsor (sponsor.name)}
            {@const lightIcon = sponsor.iconLight || sponsor.icon}
            {@const darkIcon = sponsor.iconDark}
            <svelte:element
              this={sponsor.url ? 'a' : 'article'}
              href={sponsor.url}
              target={sponsor.url ? '_blank' : undefined}
              rel={sponsor.url ? 'noopener noreferrer' : undefined}
              data-scroll-reveal
            >
              {#if lightIcon || darkIcon}
                <sponsor-icon
                  data-theme-visible="light"
                  data-invert={!lightIcon}
                >
                  <img
                    src={lightIcon || darkIcon}
                    alt={sponsor.name}
                    loading="lazy"
                  />
                </sponsor-icon>
                <sponsor-icon data-theme-visible="dark" data-invert={!darkIcon}>
                  <img
                    src={darkIcon || lightIcon}
                    alt={sponsor.name}
                    loading="lazy"
                  />
                </sponsor-icon>
              {/if}
              <h3>{sponsor.name}</h3>
              <Markdown content={sponsor.description} />
            </svelte:element>
          {/each}
        </div>
      </section>
    {/if}

    <footer>
      <span>{data.clientConfig.ctfName}</span>
      <span>Powered by <a href="https://rctf.osec.io">rCTF</a></span>
    </footer>
  </div>
</home-page>

<style>
  home-page {
    position: relative;
    isolation: isolate;
    display: block;
    inline-size: 100%;
    overflow: clip;
  }

  .ambient-glow {
    position: absolute;
    z-index: -1;
    inset: 0 0 auto;
    block-size: 70rem;
    opacity: 0.46;
    pointer-events: none;
    background:
      radial-gradient(
        ellipse at 78% 18%,
        color-mix(in oklab, var(--cyan-9) 17%, transparent),
        transparent 38rem
      ),
      radial-gradient(
        ellipse at 12% 25%,
        color-mix(in oklab, var(--lime-9) 15%, transparent),
        transparent 40rem
      ),
      linear-gradient(
        135deg,
        transparent 38%,
        color-mix(in oklab, var(--cyan-9) 4%, transparent) 50%,
        transparent 62%
      );
  }

  .page-wrap {
    inline-size: min(100% - 2rem, 82rem);
    margin-inline: auto;
  }

  .hero {
    display: grid;
    min-block-size: min(54rem, calc(100svh - var(--header-height)));
    grid-template-columns: minmax(0, 1.04fr) minmax(21rem, 0.96fr);
    align-items: center;
    gap: clamp(2rem, 5.5vw, 6rem);
    padding-block: clamp(3.5rem, 7vw, 6rem) clamp(3rem, 5vw, 4.5rem);
  }

  .hero-copy {
    min-inline-size: 0;
    animation: hero-rise 900ms cubic-bezier(0.2, 0.75, 0.2, 1) both;
  }

  .eyebrow,
  .detail-label,
  .route-index {
    font-family: var(--font-mono);
    font-size: var(--step--2);
    letter-spacing: 0.11em;
    text-transform: uppercase;
  }

  .eyebrow {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    margin: 0;
    color: var(--lime-11);
    text-shadow: 0 0 1.5rem color-mix(in oklab, var(--lime-9) 35%, transparent);
  }

  .status-light,
  .panel-topline i {
    inline-size: 0.55rem;
    aspect-ratio: 1;
    flex: none;
    border-radius: 50%;
    background: var(--lime-9);
    box-shadow: 0 0 1rem color-mix(in oklab, var(--lime-9) 75%, transparent);
    animation: status-pulse 2.2s ease-in-out infinite;
  }

  .home-copy {
    margin-block-start: 1.25rem;
  }

  .home-copy :global(prose-content) {
    font-size: clamp(1rem, 1.15vw, 1.15rem);
    line-height: 1.7;
  }

  .home-copy :global(prose-content h1),
  .home-copy :global(prose-content h2) {
    max-inline-size: 9ch;
    margin-block: 0.35em 0.28em;
    font-size: clamp(3.8rem, 8.5vw, 7.3rem);
    font-weight: 850;
    letter-spacing: -0.085em;
    line-height: 0.84;
    text-wrap: pretty;
    background: linear-gradient(
      108deg,
      var(--foreground-l0) 4%,
      var(--foreground-l0) 48%,
      var(--lime-11) 78%,
      var(--cyan-9)
    );
    background-clip: text;
    color: transparent;
    -webkit-text-fill-color: transparent;
    animation: title-focus 1s 120ms cubic-bezier(0.2, 0.75, 0.2, 1) both;
  }

  .home-copy :global(prose-content h3:first-child) {
    display: inline-flex;
    margin-block: 0 1.1rem;
    padding: 0.32rem 0.58rem;
    border: 1px solid color-mix(in oklab, var(--lime-9) 40%, transparent);
    border-radius: var(--radius-sm);
    background: color-mix(in oklab, var(--lime-9) 9%, transparent);
    color: var(--lime-11);
    font-family: var(--font-mono);
    font-size: var(--step--1);
    font-weight: var(--font-weight-medium);
    letter-spacing: 0.015em;
  }

  .home-copy :global(prose-content p) {
    max-inline-size: 58ch;
    margin-block: 0 1rem;
    color: var(--foreground-l2);
  }

  .home-copy :global(prose-content strong) {
    color: var(--foreground-l0);
    font-weight: 650;
  }

  .home-copy :global(prose-content code) {
    color: var(--lime-11);
    background: color-mix(in oklab, var(--lime-9) 9%, transparent);
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
    margin-block-start: 1.75rem;
  }

  .action {
    display: inline-flex;
    min-block-size: 3rem;
    align-items: center;
    justify-content: center;
    gap: 0.65rem;
    padding: 0.75rem 1rem;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    font-size: var(--step--1);
    font-weight: 650;
    text-decoration: none;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      box-shadow 220ms ease,
      transform 220ms cubic-bezier(0.2, 0.75, 0.2, 1);
  }

  .action:hover {
    transform: translateY(-2px);
  }

  .action:focus-visible,
  .route-card:focus-visible,
  footer a:focus-visible {
    outline: 2px solid var(--cyan-9);
    outline-offset: 3px;
  }

  .action-primary {
    color: #101510;
    background: var(--lime-9);
    box-shadow: 0 0.5rem 1.8rem
      color-mix(in oklab, var(--lime-9) 18%, transparent);
  }

  .action-primary:hover {
    background: var(--lime-10);
    box-shadow: 0 0.75rem 2.4rem
      color-mix(in oklab, var(--lime-9) 32%, transparent);
  }

  .action-primary svg,
  .route-icon svg {
    inline-size: 1.2rem;
    block-size: 1.2rem;
    fill: none;
    stroke: currentColor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 1.7;
  }

  .action-secondary {
    border-color: var(--border);
    color: var(--foreground-l0);
    background: color-mix(in oklab, var(--background-l1) 78%, transparent);
  }

  .action-secondary:hover {
    border-color: var(--cyan-9);
    background: var(--background-l2);
  }

  .hero-note {
    margin-block: 0.8rem 0;
    color: var(--foreground-l4);
    font-size: var(--step--2);
  }

  .robot-panel {
    position: relative;
    min-inline-size: 0;
    margin: 0;
    overflow: hidden;
    border: 1px solid color-mix(in oklab, var(--cyan-9) 30%, var(--border));
    border-radius: clamp(1rem, 2vw, 1.65rem);
    background: linear-gradient(
      135deg,
      color-mix(in oklab, var(--cyan-9) 7%, var(--background-l1)),
      color-mix(in oklab, var(--lime-9) 5%, var(--background-l0)) 72%
    );
    box-shadow:
      0 1.5rem 5rem color-mix(in oklab, var(--cyan-9) 8%, transparent),
      inset 0 0 3rem color-mix(in oklab, var(--lime-9) 4%, transparent);
    backdrop-filter: blur(1rem);
    transform-style: preserve-3d;
    animation: hero-rise 1.05s 130ms cubic-bezier(0.2, 0.75, 0.2, 1) both;
    transition:
      border-color 300ms ease,
      box-shadow 300ms ease,
      transform 350ms cubic-bezier(0.2, 0.75, 0.2, 1);
  }

  .robot-panel::before {
    position: absolute;
    z-index: 0;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(
      ellipse at 50% 42%,
      color-mix(in oklab, var(--cyan-9) 12%, transparent),
      transparent 68%
    );
    content: '';
    animation: panel-glow 7s ease-in-out infinite;
  }

  .robot-panel:hover {
    transform: perspective(1100px) rotateY(-2deg) rotateX(1deg) translateY(-5px);
    border-color: color-mix(in oklab, var(--lime-9) 55%, var(--cyan-9));
    box-shadow:
      0 2rem 6rem color-mix(in oklab, var(--cyan-9) 15%, transparent),
      inset 0 0 4rem color-mix(in oklab, var(--lime-9) 7%, transparent);
  }

  .robot-panel::after {
    position: absolute;
    inset: 2.5rem 0;
    pointer-events: none;
    background: repeating-linear-gradient(
      to bottom,
      transparent 0,
      transparent 5px,
      color-mix(in oklab, var(--foreground-l0) 3%, transparent) 6px
    );
    content: '';
  }

  .panel-topline,
  .panel-bottomline {
    position: relative;
    z-index: 1;
    display: flex;
    min-block-size: 2.75rem;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding-inline: 1rem;
    color: var(--foreground-l3);
    font-family: var(--font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.1em;
  }

  .panel-topline {
    border-block-end: 1px solid var(--border);
  }

  .panel-topline span:first-child,
  .signal-bars {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .panel-topline i {
    inline-size: 0.42rem;
  }

  .panel-bottomline {
    border-block-start: 1px solid var(--border);
    color: var(--lime-11);
  }

  .robot-scene {
    position: relative;
    z-index: 1;
    display: grid;
    min-block-size: clamp(19rem, 35vw, 27rem);
    place-items: center;
    overflow: hidden;
    background-image:
      linear-gradient(
        color-mix(in oklab, var(--cyan-9) 5%, transparent) 1px,
        transparent 1px
      ),
      linear-gradient(
        90deg,
        color-mix(in oklab, var(--cyan-9) 5%, transparent) 1px,
        transparent 1px
      );
    background-position: center;
    background-size: 32px 32px;
  }

  .robot-scene::before {
    position: absolute;
    inline-size: 75%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      color-mix(in oklab, var(--lime-9) 12%, transparent),
      transparent 68%
    );
    content: '';
    animation: core-pulse 5s ease-in-out infinite;
  }

  .robot {
    position: relative;
    z-index: 1;
    inline-size: min(90%, 23rem);
    overflow: visible;
    filter: drop-shadow(
      0 1.5rem 1.75rem color-mix(in oklab, var(--cyan-9) 25%, transparent)
    );
  }

  .robot-float {
    transform-origin: 50% 50%;
    animation: robot-float 5.4s ease-in-out infinite;
  }

  .robot-eye {
    transform-box: fill-box;
    transform-origin: center;
    animation: robot-blink 5.2s ease-in-out infinite;
  }

  .robot-eye + .robot-eye {
    animation-delay: 80ms;
  }

  .orbit {
    position: absolute;
    inset-inline-start: 50%;
    inset-block-start: 50%;
    inline-size: 72%;
    aspect-ratio: 1;
    border: 1px dashed color-mix(in oklab, var(--cyan-9) 25%, transparent);
    border-radius: 50%;
    transform: translate(-50%, -50%);
  }

  .orbit-two {
    inline-size: 88%;
    border-color: color-mix(in oklab, var(--lime-9) 16%, transparent);
    transform: translate(-50%, -50%) rotate(-24deg) scaleY(0.55);
  }

  .orbit-one {
    animation: orbit-turn 30s linear infinite;
  }

  .orbit-two {
    animation: orbit-turn 42s linear infinite reverse;
  }

  .scene-crosshair {
    position: absolute;
    z-index: 1;
    inline-size: 0.65rem;
    aspect-ratio: 1;
    border: 1px solid var(--cyan-9);
    transform: rotate(45deg);
  }

  .crosshair-top {
    inset-block-start: 14%;
    inset-inline-end: 16%;
  }

  .crosshair-bottom {
    inset-block-end: 18%;
    inset-inline-start: 14%;
    border-color: var(--lime-9);
  }

  .scene-coordinate {
    position: absolute;
    z-index: 1;
    color: var(--foreground-l4);
    font-family: var(--font-mono);
    font-size: 0.62rem;
    letter-spacing: 0.08em;
  }

  .hud-chip {
    position: absolute;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    padding: 0.55rem 0.7rem;
    border: 1px solid color-mix(in oklab, var(--cyan-9) 30%, var(--border));
    border-radius: var(--radius-sm);
    color: var(--foreground-l3);
    background: color-mix(in oklab, var(--background-l1) 76%, transparent);
    box-shadow: 0 0.5rem 1.5rem
      color-mix(in oklab, var(--gray-12) 13%, transparent);
    backdrop-filter: blur(0.75rem);
    font-family: var(--font-mono);
    font-size: 0.58rem;
    letter-spacing: 0.08em;
    animation: hud-float 4s ease-in-out infinite;
  }

  .hud-chip-top {
    inset-block-start: 18%;
    inset-inline-end: 6%;
  }

  .hud-chip-bottom {
    inset-block-end: 16%;
    inset-inline-start: 6%;
    animation-delay: -1.7s;
  }

  .hud-chip strong {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    color: var(--lime-11);
    font-size: 0.62rem;
    font-weight: 600;
  }

  .hud-chip strong i {
    inline-size: 0.35rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--lime-9);
    box-shadow: 0 0 0.6rem var(--lime-9);
  }

  .coordinate-left {
    inset-block-start: 50%;
    inset-inline-start: 0.75rem;
    writing-mode: vertical-rl;
    transform: rotate(180deg);
  }

  .coordinate-right {
    inset-block-end: 50%;
    inset-inline-end: 0.75rem;
    writing-mode: vertical-rl;
  }

  .signal-bars {
    block-size: 1rem;
    align-items: end;
    gap: 0.18rem;
  }

  .signal-bars i {
    inline-size: 0.18rem;
    block-size: 38%;
    background: var(--cyan-9);
    transform-origin: bottom;
    animation: signal-meter 1.1s ease-in-out infinite alternate;
  }

  .signal-bars i:nth-child(2) {
    block-size: 72%;
    animation-delay: 170ms;
  }

  .signal-bars i:nth-child(3) {
    block-size: 52%;
    animation-delay: 310ms;
  }

  .signal-bars i:nth-child(4) {
    block-size: 92%;
    background: var(--lime-9);
    animation-delay: 90ms;
  }

  .signal-ticker {
    inline-size: 100%;
    overflow: hidden;
    border-block: 1px solid
      color-mix(in oklab, var(--lime-9) 24%, var(--border));
    background: color-mix(in oklab, var(--background-l1) 76%, transparent);
  }

  .ticker-track,
  .ticker-set {
    display: flex;
    inline-size: max-content;
    align-items: center;
  }

  .ticker-track {
    animation: ticker-scroll 34s linear infinite;
  }

  .ticker-set {
    gap: clamp(1.25rem, 3vw, 2.75rem);
    padding: 0.9rem clamp(1.25rem, 3vw, 2.75rem);
    color: var(--foreground-l3);
    font-family: var(--font-mono);
    font-size: var(--step--2);
    letter-spacing: 0.14em;
    white-space: nowrap;
  }

  .ticker-set i {
    inline-size: 0.42rem;
    aspect-ratio: 1;
    flex: none;
    background: var(--lime-9);
    box-shadow: 0 0 0.8rem color-mix(in oklab, var(--lime-9) 60%, transparent);
    transform: rotate(45deg);
  }

  .event-strip {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    gap: 0.85rem;
    padding-block: 1.5rem;
  }

  .event-detail {
    position: relative;
    overflow: hidden;
    display: flex;
    min-block-size: 7rem;
    flex-direction: column;
    justify-content: center;
    gap: 0.55rem;
    padding: 1rem 1.25rem;
    border: 1px solid color-mix(in oklab, var(--cyan-9) 19%, var(--border));
    border-radius: var(--radius-md);
    background: linear-gradient(
      135deg,
      color-mix(in oklab, var(--cyan-9) 6%, var(--background-l1)),
      color-mix(in oklab, var(--lime-9) 3%, var(--background-l0))
    );
    box-shadow: inset 0 1px
      color-mix(in oklab, var(--foreground-l0) 4%, transparent);
    transition:
      transform 240ms cubic-bezier(0.2, 0.75, 0.2, 1),
      border-color 240ms ease;
  }

  .event-detail:hover {
    transform: translateY(-4px);
    border-color: color-mix(in oklab, var(--lime-9) 45%, var(--border));
  }

  .event-detail::after {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    inline-size: 0.2rem;
    background: linear-gradient(180deg, var(--cyan-9), var(--lime-9));
    opacity: 0.65;
    content: '';
  }

  .detail-label {
    color: var(--cyan-11);
  }

  .event-detail strong {
    color: var(--foreground-l0);
    font-size: var(--step-0);
    font-weight: 600;
  }

  .next-moves,
  .sponsors-section {
    padding-block: clamp(3.5rem, 7vw, 6rem);
  }

  .section-heading {
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: 2rem;
    margin-block-end: 1.5rem;
  }

  .section-heading h2,
  .division-intro h2 {
    margin: 0.55rem 0 0;
    font-size: clamp(2.4rem, 5vw, 4rem);
    font-weight: 800;
    letter-spacing: -0.07em;
    line-height: 1;
  }

  .section-summary {
    max-inline-size: 36ch;
    margin: 0;
    color: var(--foreground-l3);
    font-size: var(--step--1);
    line-height: 1.65;
  }

  .route-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
  }

  .route-card {
    position: relative;
    display: flex;
    min-block-size: 18rem;
    flex-direction: column;
    align-items: flex-start;
    overflow: hidden;
    padding: 1.5rem;
    border: 1px solid color-mix(in oklab, var(--cyan-9) 17%, var(--border));
    border-radius: 1.15rem;
    color: inherit;
    background:
      radial-gradient(
        ellipse at 100% 0,
        color-mix(in oklab, var(--cyan-9) 8%, transparent),
        transparent 52%
      ),
      color-mix(in oklab, var(--background-l1) 84%, transparent);
    text-decoration: none;
    box-shadow: 0 1.5rem 4rem
      color-mix(in oklab, var(--gray-12) 10%, transparent);
    isolation: isolate;
    transition:
      border-color 160ms ease,
      background-color 160ms ease,
      box-shadow 240ms ease,
      transform 260ms cubic-bezier(0.2, 0.75, 0.2, 1);
  }

  .route-card::before {
    position: absolute;
    z-index: -1;
    inset: -35%;
    background: radial-gradient(
      circle at 50% 50%,
      color-mix(in oklab, var(--lime-9) 18%, transparent),
      transparent 48%
    );
    opacity: 0;
    transform: scale(0.65);
    transition:
      opacity 280ms ease,
      transform 450ms cubic-bezier(0.2, 0.75, 0.2, 1);
    content: '';
  }

  .route-card:hover {
    transform: translateY(-8px) scale(1.015);
    border-color: color-mix(in oklab, var(--cyan-9) 58%, var(--border));
    box-shadow: 0 1.5rem 4rem
      color-mix(in oklab, var(--cyan-9) 12%, transparent);
  }

  .route-card:hover::before {
    opacity: 1;
    transform: scale(1);
  }

  .route-card-accent {
    border-color: color-mix(in oklab, var(--lime-9) 39%, var(--border));
    background:
      radial-gradient(
        ellipse at 100% 0,
        color-mix(in oklab, var(--lime-9) 11%, transparent),
        transparent 52%
      ),
      color-mix(in oklab, var(--lime-9) 5%, var(--background-l1));
  }

  .route-index {
    color: var(--foreground-l4);
  }

  .route-icon {
    display: grid;
    inline-size: 3rem;
    aspect-ratio: 1;
    place-items: center;
    margin-block: 1.55rem 1rem;
    border: 1px solid color-mix(in oklab, var(--cyan-9) 30%, var(--border));
    border-radius: var(--radius-sm);
    color: var(--cyan-11);
    background: color-mix(in oklab, var(--cyan-9) 7%, transparent);
    transition:
      transform 260ms cubic-bezier(0.2, 0.75, 0.2, 1),
      box-shadow 260ms ease;
  }

  .route-card:hover .route-icon {
    transform: rotate(-6deg) scale(1.1);
    box-shadow: 0 0 1.25rem color-mix(in oklab, var(--cyan-9) 22%, transparent);
  }

  .route-card-accent .route-icon {
    border-color: color-mix(in oklab, var(--lime-9) 36%, var(--border));
    color: var(--lime-11);
    background: color-mix(in oklab, var(--lime-9) 8%, transparent);
  }

  .route-card-accent:hover .route-icon {
    box-shadow: 0 0 1.25rem color-mix(in oklab, var(--lime-9) 25%, transparent);
  }

  .route-card h3 {
    margin: 0;
    font-size: var(--step-1);
    font-weight: 650;
  }

  .route-card p {
    max-inline-size: 38ch;
    margin: 0.55rem 0 1.25rem;
    color: var(--foreground-l3);
    font-size: var(--step--1);
    line-height: 1.6;
  }

  .route-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    margin-block-start: auto;
    color: var(--lime-11);
    font-size: var(--step--1);
    font-weight: 600;
  }

  .route-link b {
    font-size: 1.1em;
  }

  .division-section {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2rem;
    padding: 1.5rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: color-mix(in oklab, var(--background-l1) 84%, transparent);
  }

  .division-intro h2 {
    font-size: clamp(1.5rem, 3vw, 2.25rem);
  }

  .division-list {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.65rem;
  }

  .division-chip {
    display: flex;
    min-block-size: 2.8rem;
    align-items: center;
    gap: 0.75rem;
    padding: 0.55rem 0.8rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background: var(--background-l2);
    font-size: var(--step--1);
  }

  .division-chip code {
    color: var(--cyan-11);
    font-family: var(--font-mono);
    font-size: var(--step--2);
  }

  .closing-cta {
    position: relative;
    display: grid;
    min-block-size: 24rem;
    align-items: center;
    margin-block: clamp(3rem, 7vw, 6rem);
    padding: clamp(2rem, 6vw, 5rem);
    overflow: hidden;
    border: 1px solid color-mix(in oklab, var(--lime-9) 34%, var(--border));
    border-radius: clamp(1.25rem, 3vw, 2rem);
    background:
      radial-gradient(
        ellipse at 82% 50%,
        color-mix(in oklab, var(--cyan-9) 16%, transparent),
        transparent 35rem
      ),
      linear-gradient(
        115deg,
        color-mix(in oklab, var(--lime-9) 8%, var(--background-l1)),
        color-mix(in oklab, var(--cyan-9) 5%, var(--background-l0)) 72%
      );
    box-shadow:
      0 2rem 6rem color-mix(in oklab, var(--gray-12) 15%, transparent),
      inset 0 1px color-mix(in oklab, var(--foreground-l0) 7%, transparent);
    isolation: isolate;
  }

  .closing-cta::before {
    position: absolute;
    z-index: -1;
    inset: -35%;
    background: conic-gradient(
      from 40deg at 72% 50%,
      transparent 0deg,
      color-mix(in oklab, var(--lime-9) 14%, transparent) 80deg,
      transparent 155deg,
      color-mix(in oklab, var(--cyan-9) 18%, transparent) 240deg,
      transparent 330deg
    );
    filter: blur(1.5rem);
    opacity: 0.65;
    animation: closing-glow 18s linear infinite;
    content: '';
  }

  .closing-copy {
    position: relative;
    z-index: 1;
    max-inline-size: 42rem;
  }

  .closing-copy h2 {
    margin: 1.1rem 0 0.9rem;
    font-size: clamp(3.2rem, 7.5vw, 6rem);
    font-weight: 850;
    letter-spacing: -0.085em;
    line-height: 0.9;
    background: linear-gradient(
      110deg,
      var(--foreground-l0) 10%,
      var(--lime-11) 68%,
      var(--cyan-9)
    );
    background-clip: text;
    color: transparent;
    -webkit-text-fill-color: transparent;
  }

  .closing-copy > p:not(.eyebrow) {
    max-inline-size: 43ch;
    margin: 0 0 1.5rem;
    color: var(--foreground-l2);
    font-size: var(--step-0);
    line-height: 1.65;
  }

  .closing-orbit {
    position: absolute;
    z-index: 0;
    inset-block-start: 50%;
    inset-inline-end: 8%;
    inline-size: clamp(11rem, 29vw, 23rem);
    aspect-ratio: 1;
    border: 1px solid color-mix(in oklab, var(--cyan-9) 22%, transparent);
    border-radius: 50%;
    transform: translateY(-50%);
    animation: orbit-turn 44s linear infinite;
  }

  .closing-copy {
    z-index: 2;
  }

  .closing-orbit::before,
  .closing-orbit::after,
  .closing-orbit span {
    position: absolute;
    inset: 12%;
    border: 1px dashed color-mix(in oklab, var(--lime-9) 35%, transparent);
    border-radius: 50%;
    content: '';
  }

  .closing-orbit::before {
    transform: rotateX(68deg);
  }

  .closing-orbit::after {
    inset: 28%;
    border-style: solid;
    border-color: color-mix(in oklab, var(--cyan-9) 34%, transparent);
  }

  .closing-orbit span:first-child {
    inset: 49%;
    border: 0;
    background: var(--lime-9);
    box-shadow:
      0 0 1.5rem var(--lime-9),
      0 0 5rem color-mix(in oklab, var(--lime-9) 58%, transparent);
  }

  .closing-orbit span:nth-child(2),
  .closing-orbit span:nth-child(3) {
    inset: 4%;
    border-style: solid;
    border-color: transparent;
    border-top-color: var(--cyan-9);
    transform: rotate(38deg);
  }

  .closing-orbit span:nth-child(3) {
    inset: 19%;
    border-top-color: var(--lime-9);
    transform: rotate(210deg);
  }

  .closing-coordinate {
    position: absolute;
    inset-block-end: 1.5rem;
    inset-inline-end: 1.75rem;
    color: var(--foreground-l4);
    font-family: var(--font-mono);
    font-size: var(--step--2);
    letter-spacing: 0.12em;
  }

  .sponsors-section {
    padding-block-end: 3rem;
  }

  .sponsors-heading {
    margin-block-end: 1.25rem;
  }

  .sponsor-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: 1rem;
  }

  .sponsor-grid > :global(a),
  .sponsor-grid > :global(article) {
    display: flex;
    min-inline-size: 0;
    flex-direction: column;
    gap: 0.7rem;
    padding: 1rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    color: inherit;
    background: color-mix(in oklab, var(--background-l1) 84%, transparent);
  }

  .sponsor-grid > :global(a) {
    text-decoration: none;
    transition:
      border-color 160ms ease,
      background-color 160ms ease,
      transform 240ms cubic-bezier(0.2, 0.75, 0.2, 1);
  }

  .sponsor-grid > :global(a:hover) {
    transform: translateY(-4px);
    border-color: var(--cyan-9);
    background: var(--background-l2);
  }

  .sponsor-grid :global(sponsor-icon) {
    display: grid;
    min-block-size: 4rem;
    place-items: center;
  }

  .sponsor-grid :global(sponsor-icon[data-invert='true'] img) {
    filter: invert(1);
  }

  .sponsor-grid :global(img) {
    inline-size: 100%;
    block-size: auto;
    max-block-size: 6rem;
    object-fit: contain;
    padding: 0.4rem;
  }

  .sponsor-grid :global(h3) {
    margin: 0;
    font-size: var(--step-0);
    font-weight: 600;
  }

  .sponsor-grid :global(prose-content) {
    color: var(--foreground-l3);
    font-size: var(--step--1);
  }

  footer {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding-block: 1.5rem;
    border-block-start: 1px solid var(--border);
    color: var(--foreground-l4);
    font-size: var(--step--2);
  }

  footer a {
    --underline: currentColor;
    color: var(--foreground-l3);
  }

  @supports (animation-timeline: view()) {
    [data-scroll-reveal] {
      animation: scroll-reveal 1s linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 48%;
    }

    .route-grid > :nth-child(2) {
      animation-range: entry 5% entry 53%;
    }

    .route-grid > :nth-child(3) {
      animation-range: entry 10% entry 58%;
    }
  }

  @supports (animation-timeline: scroll()) {
    .ambient-glow {
      animation: ambient-drift 1s linear both;
      animation-timeline: scroll(root block);
      animation-range: 0 85vh;
    }
  }

  @keyframes ticker-scroll {
    to {
      transform: translateX(-50%);
    }
  }

  @keyframes hud-float {
    0%,
    100% {
      translate: 0 0;
    }

    50% {
      translate: 0 -0.35rem;
    }
  }

  @keyframes hero-rise {
    from {
      opacity: 0;
      translate: 0 2.5rem;
      filter: blur(0.35rem);
    }

    to {
      opacity: 1;
      translate: 0 0;
      filter: blur(0);
    }
  }

  @keyframes title-focus {
    from {
      opacity: 0;
      translate: 0 1.25rem;
      scale: 0.97;
    }

    to {
      opacity: 1;
      translate: 0 0;
      scale: 1;
    }
  }

  @keyframes scroll-reveal {
    from {
      opacity: 0;
      translate: 0 3rem;
      scale: 0.975;
      filter: blur(0.4rem);
    }

    to {
      opacity: 1;
      translate: 0 0;
      scale: 1;
      filter: blur(0);
    }
  }

  @keyframes ambient-drift {
    to {
      translate: 0 12vh;
      scale: 1.15;
      opacity: 0.55;
    }
  }

  @keyframes status-pulse {
    0%,
    100% {
      opacity: 1;
      scale: 1;
    }

    50% {
      opacity: 0.55;
      scale: 0.78;
    }
  }

  @keyframes panel-glow {
    0%,
    100% {
      opacity: 0.45;
      scale: 0.9;
    }

    50% {
      opacity: 0.85;
      scale: 1.1;
    }
  }

  @keyframes core-pulse {
    0%,
    100% {
      opacity: 0.55;
      scale: 0.92;
    }

    50% {
      opacity: 1;
      scale: 1.08;
    }
  }

  @keyframes orbit-turn {
    to {
      rotate: 1turn;
    }
  }

  @keyframes signal-meter {
    from {
      scale: 1 0.55;
    }

    to {
      scale: 1 1;
    }
  }

  @keyframes closing-glow {
    to {
      rotate: 1turn;
    }
  }

  @keyframes robot-float {
    0%,
    100% {
      transform: translateY(0);
    }

    @keyframes robot-blink {
      0%,
      44%,
      48%,
      100% {
        scale: 1 1;
      }

      46% {
        scale: 1 0.08;
      }
    }

    50% {
      transform: translateY(-7px);
    }
  }

  @media (width <= 52rem) {
    .hero {
      grid-template-columns: minmax(0, 1fr);
      gap: 2rem;
    }

    .robot-panel {
      max-inline-size: 38rem;
      margin-inline: auto;
      inline-size: 100%;
    }

    .robot-scene {
      min-block-size: clamp(21rem, 65vw, 27rem);
    }

    .robot {
      inline-size: min(72%, 16rem);
    }

    .section-heading {
      align-items: flex-start;
      flex-direction: column;
      gap: 0.75rem;
    }

    .section-summary {
      max-inline-size: 55ch;
    }

    .closing-orbit {
      inset-inline-end: -4rem;
      inline-size: 15rem;
      opacity: 0.55;
    }
  }

  @media (width <= 40rem) {
    .page-wrap {
      inline-size: min(100% - 1.25rem, 76rem);
    }

    .hero {
      padding-block-start: 2.5rem;
    }

    .home-copy :global(prose-content h1),
    .home-copy :global(prose-content h2) {
      font-size: clamp(3rem, 15vw, 4.5rem);
    }

    .event-strip {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .event-detail {
      padding-inline: 0.75rem;
    }

    .event-detail:last-child:nth-child(odd) {
      grid-column: 1 / -1;
    }

    .event-detail strong {
      font-size: var(--step--2);
    }

    .route-grid {
      grid-template-columns: minmax(0, 1fr);
    }

    .route-card {
      min-block-size: 14rem;
    }

    .closing-cta {
      min-block-size: 28rem;
      align-items: start;
      padding: 1.5rem;
    }

    .closing-orbit {
      inset-block-start: auto;
      inset-block-end: -5rem;
      inset-inline-end: -3rem;
      inline-size: 13rem;
      transform: none;
    }

    .closing-coordinate {
      inset-block-end: 1rem;
      inset-inline-end: 1rem;
    }

    .division-section {
      align-items: flex-start;
      flex-direction: column;
      padding: 1.1rem;
    }

    .division-list {
      justify-content: flex-start;
    }

    footer {
      flex-direction: column;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .robot-float,
    .robot-eye,
    .orbit-one,
    .orbit-two,
    .closing-orbit,
    .closing-cta::before,
    .robot-panel::before,
    .ticker-track,
    .hud-chip,
    .status-light,
    .panel-topline i,
    .robot-scene::before,
    .signal-bars i,
    .hero-copy,
    .robot-panel,
    .home-copy :global(prose-content h2),
    .ambient-glow {
      animation: none;
    }

    [data-scroll-reveal] {
      animation: none !important;
    }

    .action,
    .route-card,
    .route-card::before,
    .route-icon,
    .event-detail,
    .sponsor-grid > :global(a) {
      transition: none;
    }
  }
</style>
