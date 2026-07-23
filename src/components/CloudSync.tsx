import { useCloudSync } from '@/hooks/useCloudSync'

/** Invisible - exists only so useCloudSync (which needs useAuth) can run
 *  once near the app root, inside AuthProvider's children. */
export default function CloudSync() {
  useCloudSync()
  return null
}
