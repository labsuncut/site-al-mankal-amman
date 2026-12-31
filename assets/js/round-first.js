// Runs before the page is shown, so nothing changes its place afterwards: the page moves when scripts work and the visitor has not asked for less movement.
document.documentElement.className = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'js' : 'js moves';
