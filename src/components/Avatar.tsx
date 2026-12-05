/** Placeholder avatar: a circle with the first letter of the username (avatars are not uploaded). */
export default function Avatar({ username, size = 40 }: { username: string; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.45 }} aria-hidden="true">
      {username.charAt(0).toUpperCase()}
    </span>
  )
}
