/**
 * Cardinal motion — reveal-on-scroll.
 * Progressive enhancement: elements are only hidden AFTER this script tags
 * them with .cip-reveal, so if JS never runs nothing is ever invisible.
 * Honors prefers-reduced-motion by doing nothing at all.
 */
/* prefers-reduced-motion: stop and remove autoplaying hero videos (the
   /careers/ hero loop). CSS already hides them under reduce; removing the
   element also aborts the media download. The section's static background
   photo takes over, so nothing goes blank. */
(function () {
	if ( ! ( window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) ) return;
	document.querySelectorAll( 'video.cip-hero-video[autoplay]' ).forEach( function ( v ) {
		try {
			v.pause();
			v.removeAttribute( 'autoplay' );
			v.remove();
		} catch ( e ) { /* leave it hidden via CSS */ }
	} );
})();

/* Pause videos when scrolled out of view (runs regardless of reduced-motion). */
(function () {
	if ( ! ( 'IntersectionObserver' in window ) ) return;
	var vids = document.querySelectorAll( 'video' );
	if ( ! vids.length ) return;

	var io = new IntersectionObserver( function ( entries ) {
		entries.forEach( function ( e ) {
			var v = e.target;
			if ( ! e.isIntersecting && ! v.paused ) {
				v.pause();
				v.__cipAutoPaused = true;
			} else if ( e.isIntersecting && v.__cipAutoPaused ) {
				v.__cipAutoPaused = false;
				// Only resume automatically if the video can't make sound (muted autoplay style).
				if ( v.muted ) {
					v.play().catch( function () {} );
				}
			}
		} );
	}, { threshold: 0.25 } );

	vids.forEach( function ( v ) {
		io.observe( v );
	} );
})();

(function () {
	if ( window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) return;
	if ( ! ( 'IntersectionObserver' in window ) ) return;

	var SELECTORS = [
		'.cip-card',
		'.cip-team-card',
		'.cip-media-grid--clean figure',
		'.cip-team-section-head',
		'.cip-band > *',
		'.cip-cta-strip > *'
	].join( ',' );

	var els = document.querySelectorAll( SELECTORS );
	if ( ! els.length ) return;

	var io = new IntersectionObserver( function ( entries ) {
		entries.forEach( function ( e ) {
			if ( e.isIntersecting ) {
				e.target.classList.add( 'cip-inview' );
				io.unobserve( e.target );
			}
		} );
	}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 } );

	var stagger = {}; // per-parent stagger so grid siblings cascade
	els.forEach( function ( el ) {
		// Already on screen at load? Skip the animation entirely — no pop-in.
		var r = el.getBoundingClientRect();
		if ( r.top < window.innerHeight && r.bottom > 0 ) return;
		var p = el.parentNode;
		var n = ( p && p.__cipN ) ? p.__cipN : 0;
		if ( p ) p.__cipN = n + 1;
		el.style.transitionDelay = Math.min( n * 70, 280 ) + 'ms';
		el.classList.add( 'cip-reveal' );
		io.observe( el );
	} );
})();
