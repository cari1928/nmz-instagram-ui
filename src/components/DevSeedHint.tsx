const SEED_USERS = ['ann', 'bob', 'cara', 'dan', 'eve', 'finn']
const SEED_PASSWORD = 'password123'

interface DevSeedHintProps {
  onPick: (email: string, password: string) => void
}

/** Lists the dev seed users; the page only renders it when import.meta.env.DEV is true. */
export default function DevSeedHint({ onPick }: DevSeedHintProps) {
  return (
    <aside className="dev-hint">
      <strong>Dev seed users</strong> (password <code>{SEED_PASSWORD}</code>)
      <ul>
        {SEED_USERS.map((name) => (
          <li key={name}>
            <button type="button" className="link-button" onClick={() => onPick(`${name}@example.com`, SEED_PASSWORD)}>
              {name}@example.com
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
