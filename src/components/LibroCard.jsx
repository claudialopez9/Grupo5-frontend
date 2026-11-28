import { Link } from 'react-router-dom'
import TapaLibro from './TapaLibro'

// Tarjeta de un libro del catálogo. Los botones de abajo llegan por "children"
const LibroCard = ({ id, titulo, autor, isbn, categoria, disponibles, total, elegirLibro, children }) => {
  const hayDisponibles = disponibles > 0

  return (
    <article className="d-flex flex-column gap-3 h-100">
      <Link to="/detalle" className="text-decoration-none" onClick={() => elegirLibro(id)}>
        <TapaLibro titulo={titulo} autor={autor} categoria={categoria} />
      </Link>

      <div className="d-flex flex-column gap-1">
        <span className={`fw-bold ${hayDisponibles ? 'text-success' : 'text-danger'}`}>
          {hayDisponibles ? `${disponibles} de ${total} disponibles` : `Prestados los ${total}`}
        </span>
        <span className="small text-body-secondary">ISBN {isbn}</span>
        <Link to="/detalle" className="small fw-semibold" onClick={() => elegirLibro(id)}>
          Ver detalle
        </Link>
      </div>

      {children && <div className="mt-auto">{children}</div>}
    </article>
  )
}

export default LibroCard
