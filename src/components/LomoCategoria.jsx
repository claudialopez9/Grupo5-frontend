import { colorDeCategoria } from '../data/categorias'

const LomoCategoria = ({ categoria }) => {
  return (
    <span
      className="lomo-mini rounded-1 flex-shrink-0"
      style={{ backgroundColor: colorDeCategoria(categoria) }}
      aria-hidden="true"
    ></span>
  )
}

export default LomoCategoria
