import { useEffect } from 'react'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | BatikKita` : 'BatikKita'
  }, [title])
}
