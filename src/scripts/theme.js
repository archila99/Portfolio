// Loaded as a small blocking script in <head>, so a saved theme applies before the first paint.
// It is a separate file, not inline, to stay within the Content Security Policy.
;(() => {
  const root = document.documentElement
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

  const saved = () => {
    try {
      const value = window.localStorage.getItem('theme')
      return value === 'light' || value === 'dark' ? value : null
    } catch {
      return null
    }
  }

  const apply = () => {
    const choice = saved()
    if (choice) root.dataset.theme = choice
    else delete root.dataset.theme
  }

  const isDark = () => (root.dataset.theme ?? (systemDark.matches ? 'dark' : 'light')) === 'dark'

  apply()

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('[data-theme-toggle]')
    if (!toggle) return
    const sync = () => toggle.setAttribute('aria-pressed', String(isDark()))

    toggle.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark'
      root.dataset.theme = next
      try {
        window.localStorage.setItem('theme', next)
      } catch {
        // Storage is unavailable: the choice lasts until the next page.
      }
      sync()
    })
    systemDark.addEventListener('change', sync)
    window.addEventListener('storage', () => {
      apply()
      sync()
    })
    toggle.hidden = false
    sync()
  })
})()
