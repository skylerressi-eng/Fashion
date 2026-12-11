/**
 * Until accounts arrive in Phase 4, everything belongs to one local user with
 * a fixed id. Phase 4 replaces this with the signed-in user.
 */
import { users } from './schema.js';
import type { Db } from './client.js';

export const LOCAL_USER_ID = '00000000-0000-4000-8000-000000000001';

export async function ensureLocalUser(db: Db): Promise<void> {
  await db.insert(users).values({ id: LOCAL_USER_ID }).onConflictDoNothing();
}
