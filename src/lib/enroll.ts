import { pool } from "@/lib/db"

/**
 * Makes a signed-up account a family player, with no admin step. Creating an
 * account already required the family invite code, so every account belongs.
 *
 * - A player the admin added ahead of time with the same email is connected and
 *   keeps the name the admin gave them.
 * - Otherwise a new player is created from the account's name.
 * - The ADMIN_EMAIL account is an admin, and so is the very first player, so a
 *   new family is never left without one.
 *
 * Safe to call repeatedly: it does nothing once the account has a player.
 * Not marked server-only because the Better Auth CLI loads the auth config.
 */
export async function enrollFamilyMember(user: { id: string; name: string; email: string }) {
  const email = user.email.trim().toLowerCase()
  const isAdminEmail = email === process.env.ADMIN_EMAIL?.trim().toLowerCase()
  await pool.query(
    `INSERT INTO family_members (user_id, display_name, email, role)
     SELECT $1, $2, $3,
            CASE WHEN $4::boolean OR NOT EXISTS (SELECT 1 FROM family_members WHERE role = 'admin') THEN 'admin' ELSE 'member' END
     WHERE NOT EXISTS (SELECT 1 FROM family_members WHERE user_id = $1)
     ON CONFLICT (email) DO UPDATE
       SET user_id = EXCLUDED.user_id,
           role = CASE WHEN $4::boolean THEN 'admin' ELSE family_members.role END
       WHERE family_members.user_id IS NULL`,
    [user.id, user.name.trim() || email, email, isAdminEmail],
  )
}
