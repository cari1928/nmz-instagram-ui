import { useParams } from 'react-router'

export default function ProfilePage() {
  const { userId } = useParams()

  return (
    <section>
      <h1>Profile</h1>
      <p>User: {userId}</p>
      <p>Placeholder, filled in by ticket-8-2.</p>
    </section>
  )
}
