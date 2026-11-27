import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getSettings } from '../services/settingsService'

const DEFAULTS = {
  site_name: 'BatikKita',
  site_tagline: 'Discover · Learn · Create',
  site_description: 'Platform edukasi digital interaktif tentang batik Indonesia dengan fokus budaya Jawa Tengah.',
  contact_email: '',
  instagram_url: '',
  youtube_url: '',
  facebook_url: '',
  tiktok_url: '',
  logo_url: null,
}

const SettingsContext = createContext(DEFAULTS)

/** Nama, tagline, logo, dan tautan sosial dari pengaturan admin. Memakai nilai bawaan bila API belum siap. */
export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS)

  useEffect(() => {
    getSettings()
      .then((s) => setSettings({ ...DEFAULTS, ...s }))
      .catch(() => {})
  }, [])

  const updateSettings = useCallback((next) => {
    setSettings((current) => ({ ...current, ...next }))
  }, [])

  return <SettingsContext.Provider value={{ ...settings, updateSettings }}>{children}</SettingsContext.Provider>
}

export const useSettings = () => useContext(SettingsContext)
