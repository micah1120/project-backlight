/** Re-exports — client data lives in `clientProjectsDb` until Supabase is connected. */
export {
  type ClientProject,
  type StoredClientProject,
  type StoredClientQuote,
  storedClientProjects,
  lookupClientProject,
  lookupClientQuote,
  searchClientProjects,
  listClientProjects,
  getClientProjectById,
} from '@/lib/clientProjectsDb'