export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header className="page-intro">
      <h1 className="intro-title">{title}</h1>
      {description && <p className="intro-bio">{description}</p>}
    </header>
  )
}
