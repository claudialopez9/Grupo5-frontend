// Estante de libros

const Estante = ({ lomos, etiqueta }) => {
  return (
    <div className="mw-100">
      <ul
        className="list-unstyled d-flex align-items-end gap-2 px-2 mb-0"
        aria-label={etiqueta}
        aria-hidden={etiqueta ? undefined : true}
      >
        {lomos.map((lomo) => (
          <li
            key={lomo.id}
            className={
              lomo.vacio
                ? 'lomo-vacio rounded-1'
                : 'lomo-vertical con-lomo d-flex align-items-center overflow-hidden py-3 rounded-1 text-white small fw-bold lh-sm'
            }
            style={{
              backgroundColor: lomo.color,
              height: `${lomo.alto}px`,
              width: `${lomo.ancho}px`,
              flexShrink: 1,
              minWidth: 0,
            }}
          >
            {lomo.titulo}
          </li>
        ))}
      </ul>
      <div className="py-1 bg-dark rounded-1" aria-hidden="true"></div>
    </div>
  )
}

export default Estante