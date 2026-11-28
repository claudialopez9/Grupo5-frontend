import { colorDeCategoria } from '../data/categorias'

// Tapa dibujada con el color de la categoría (se usa cuando no hay foto de la tapa)
const TapaLibro = ({ titulo, autor, categoria }) => {
  return (
    <div
      className="tapa-libro con-lomo d-flex flex-column justify-content-between text-white p-3 ps-4"
      style={{ backgroundColor: colorDeCategoria(categoria) }}
    >
      <span className="small fw-semibold">{categoria}</span>
      <div className="d-flex flex-column gap-2">
        <p className="fs-4 fw-bold lh-sm mb-0">{titulo}</p>
        {autor && <span className="fw-medium">{autor}</span>}
      </div>
    </div>
  )
}

export default TapaLibro
