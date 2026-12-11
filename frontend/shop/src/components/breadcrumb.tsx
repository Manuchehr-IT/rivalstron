import { Link } from "react-router-dom"

interface BreadcrumbProps {
  items: { label: string; to?: string }[]
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <div className="mb-5 text-[13px] text-muted-foreground">
      {items.map((item, i) => (
        <span key={i}>
          {item.to ? (
            <Link to={item.to} className="hover:text-foreground">
              {item.label}
            </Link>
          ) : (
            <span className="text-foreground">{item.label}</span>
          )}
          {i < items.length - 1 && <span className="mx-1.5">·</span>}
        </span>
      ))}
    </div>
  )
}
