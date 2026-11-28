import LomoCategoria from './LomoCategoria'
import { formatearFecha, estaVencido, detalleEstado } from '../utils/fechas'

// Una fila de préstamo del Panel. Los botones de cada lista llegan por "children"
const FilaPrestamo = ({ prestamo, libro, alumno, children }) => {
  const vencido = estaVencido(prestamo)
  const esSolicitud = prestamo.estado === 'Pendiente'
  const nombreAlumno = alumno ? `${alumno.nombre} ${alumno.apellido}` : 'Alumno no encontrado'

  return (
    <li className="d-flex flex-column flex-sm-row align-items-sm-center gap-3 py-3 border-bottom">
      <div className="d-flex align-items-center gap-3 flex-grow-1">
        <LomoCategoria categoria={libro?.categoria} />
        <div>
          <p className="fw-semibold mb-0">{libro ? libro.titulo : 'Libro no encontrado'}</p>
          <p className="small text-body-secondary mb-0">
            {esSolicitud
              ? `${nombreAlumno}, lo pidió el ${formatearFecha(prestamo.fechaSolicitud)}`
              : `${nombreAlumno}, devuelve el ${formatearFecha(prestamo.fechaDevolucion)}`}
          </p>
          {!esSolicitud && (
            <p className={`small mb-0 ${vencido ? 'text-danger fw-semibold' : 'text-body-secondary'}`}>
              {detalleEstado(prestamo)}
            </p>
          )}
        </div>
      </div>
      <div className="d-flex gap-2 flex-shrink-0">{children}</div>
    </li>
  )
}

export default FilaPrestamo
