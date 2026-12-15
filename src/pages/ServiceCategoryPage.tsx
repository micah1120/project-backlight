import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { useStartProject } from '@/components/layout/StartProject'
import { getServiceKindBySlug, serviceSlugToType } from '@/lib/serviceSlugs'

/** Legacy `/services/:slug` URLs open the quote modal on the home page. */
export function ServiceCategoryPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const { openProject } = useStartProject()
  const kind = getServiceKindBySlug(slug)
  const type = kind ? serviceSlugToType(slug) : null

  useEffect(() => {
    navigate('/', { replace: true })
    if (type) {
      const frame = requestAnimationFrame(() => openProject({ service: type }))
      return () => cancelAnimationFrame(frame)
    }
  }, [navigate, openProject, type])

  return null
}