import { useEffect, useState } from 'react'
import { Container, Row, Col, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Swal from 'sweetalert2'
import ModalPrestamo from '../components/ModalPrestamo'
import LomoCategoria from '../components/LomoCategoria'
import FilaPrestamo from '../components/FilaPrestamo'
import { formatearFecha, diasHasta, estaVencido, estaEnPoder } from '../utils/fechas'

const Panel = ({
  usuario,
  libros,
  alumnos,
  prestamos,
  entregarPrestamo,
  cancelarSolicitud,
  registrarDevolucion,
  registrarPrestamoDirecto,
}) => {
  const [mostrarModal, setMostrarModal] = useState(false)

  // Título de la pestaña del navegador
  useEffect(() => {
    document.title = 'Panel | BiblioFRT'
  }, [])

  const buscarLibro = (id) => libros.find((libro) => libro.id === id)
  const buscarAlumno = (id) => alumnos.find((alumno) => alumno.id === id)

  // Cálculos del resumen
  const solicitudes = prestamos.filter((p) => p.estado === 'Pendiente')
  const enCurso = prestamos.filter((p) => estaEnPoder(p))
  const vencidos = enCurso.filter((p) => estaVencido(p))
  const vencenPronto = enCurso.filter((p) => !estaVencido(p) && diasHasta(p.fechaDevolucion) <= 7)
  const librosDisponibles = libros.filter((libro) => libro.disponibles > 0)

  const resumen = [
    { id: 'solicitudes', numero: solicitudes.length, texto: 'solicitudes para entregar' },
    { id: 'en-curso', numero: enCurso.length, texto: 'libros prestados ahora' },
    { id: 'vencidos', numero: vencidos.length, texto: 'préstamos vencidos', alerta: vencidos.length > 0 },
    { id: 'disponibles', numero: librosDisponibles.length, texto: 'libros con ejemplares disponibles' },
  ]

  // Ranking: cuántas veces se pidió cada libro
  const masPedidos = libros
    .map((libro) => ({ ...libro, veces: prestamos.filter((p) => p.libroId === libro.id).length }))
    .filter((libro) => libro.veces > 0)
    .sort((a, b) => b.veces - a.veces)
    .slice(0, 5)

  const manejarEntrega = async (prestamo) => {
    const libro = buscarLibro(prestamo.libroId)
    const respuesta = await Swal.fire({
      icon: 'question',
      title: '¿Entregar el libro?',
      text: `Se registra el préstamo de "${libro ? libro.titulo : 'el libro'}" con devolución en 14 días.`,
      showCancelButton: true,
      confirmButtonText: 'Entregar',
      cancelButtonText: 'Volver',
    })
    if (!respuesta.isConfirmed) return

    entregarPrestamo(prestamo.id)
    Swal.fire({
      icon: 'success',
      title: 'Préstamo registrado',
      confirmButtonText: 'Entendido',
    })
  }

  const manejarCancelacion = async (prestamo) => {
    const respuesta = await Swal.fire({
      icon: 'warning',
      title: '¿Cancelar la solicitud?',
      text: 'El ejemplar reservado vuelve a estar disponible para otra persona.',
      showCancelButton: true,
      confirmButtonText: 'Cancelar solicitud',
      cancelButtonText: 'Volver',
    })
    if (!respuesta.isConfirmed) return

    cancelarSolicitud(prestamo.id)
    Swal.fire({
      icon: 'success',
      title: 'Solicitud cancelada',
      confirmButtonText: 'Entendido',
    })
  }

  const manejarDevolucion = async (prestamo) => {
    const libro = buscarLibro(prestamo.libroId)
    const respuesta = await Swal.fire({
      icon: 'question',
      title: '¿Registrar la devolución?',
      text: `"${libro ? libro.titulo : 'El libro'}" va a quedar como devuelto y disponible para otro préstamo.`,
      showCancelButton: true,
      confirmButtonText: 'Registrar devolución',
      cancelButtonText: 'Volver',
    })
    if (!respuesta.isConfirmed) return

    registrarDevolucion(prestamo.id)
    Swal.fire({
      icon: 'success',
      title: 'Devolución registrada',
      confirmButtonText: 'Entendido',
    })
  }

  // La usa el modal. Devuelve true si se registró, para que el modal limpie el formulario
  const manejarPrestamoDirecto = (alumnoId, libroId) => {
    const resultado = registrarPrestamoDirecto(alumnoId, libroId)
    if (!resultado.ok) {
      Swal.fire({
        icon: 'error',
        title: 'No se puede registrar el préstamo',
        text: resultado.mensaje,
        confirmButtonText: 'Entendido',
      })
      return false
    }
    setMostrarModal(false)
    Swal.fire({
      icon: 'success',
      title: 'Préstamo registrado',
      text: `Devolución el ${formatearFecha(resultado.prestamo.fechaDevolucion)}.`,
      confirmButtonText: 'Entendido',
    })
    return true
  }

  return (
    <>
      <section className="bg-body-tertiary">
        <Container className="py-5">
          <h1 className="titulo-principal display-5 fw-bold mb-3">Panel de la biblioteca</h1>
          <p className="lead mb-4">Hola, {usuario.nombre}. Esto es lo que necesita atención hoy.</p>
          <div className="d-flex flex-wrap gap-2">
            <Button variant="dark" size="lg" onClick={() => setMostrarModal(true)}>
              Registrar préstamo
            </Button>
            <Button as={Link} to="/panel/agregar-libro" variant="outline-dark" size="lg">
              Agregar libros
            </Button>
          </div>
        </Container>
      </section>

      <Container className="py-5 mb-4">
        <section aria-label="Resumen" className="mb-5">
          <Row className="g-3">
            {resumen.map((dato) => (
              <Col key={dato.id} xs={6} lg={3}>
                <article className="border rounded-3 p-3 h-100 bg-white">
                  <p className={`fs-1 fw-bold lh-1 mb-1 ${dato.alerta ? 'text-danger' : ''}`}>{dato.numero}</p>
                  <p className="text-body-secondary mb-0">{dato.texto}</p>
                </article>
              </Col>
            ))}
          </Row>
        </section>

        <Row className="g-4 g-lg-5">
          <Col lg={7}>
            <section className="mb-5" aria-labelledby="titulo-solicitudes">
              <h2 id="titulo-solicitudes" className="fs-4 fw-bold mb-2">
                Solicitudes para entregar
              </h2>
              {solicitudes.length > 0 ? (
                <ul className="list-unstyled mb-0">
                  {solicitudes.map((p) => (
                    <FilaPrestamo
                      key={p.id}
                      prestamo={p}
                      libro={buscarLibro(p.libroId)}
                      alumno={buscarAlumno(p.alumnoId)}
                    >
                      <Button variant="dark" size="sm" onClick={() => manejarEntrega(p)}>
                        Entregar
                      </Button>
                      <Button variant="outline-secondary" size="sm" onClick={() => manejarCancelacion(p)}>
                        Cancelar
                      </Button>
                    </FilaPrestamo>
                  ))}
                </ul>
              ) : (
                <p className="text-body-secondary">No hay solicitudes esperando retiro.</p>
              )}
            </section>

            <section className="mb-5" aria-labelledby="titulo-vencidos">
              <h2 id="titulo-vencidos" className="fs-4 fw-bold mb-2">
                Vencidos
              </h2>
              {vencidos.length > 0 ? (
                <ul className="list-unstyled mb-0">
                  {vencidos.map((p) => (
                    <FilaPrestamo
                      key={p.id}
                      prestamo={p}
                      libro={buscarLibro(p.libroId)}
                      alumno={buscarAlumno(p.alumnoId)}
                    >
                      <Button variant="outline-dark" size="sm" onClick={() => manejarDevolucion(p)}>
                        Registrar devolución
                      </Button>
                    </FilaPrestamo>
                  ))}
                </ul>
              ) : (
                <p className="text-body-secondary">No hay préstamos vencidos.</p>
              )}
            </section>

            <section aria-labelledby="titulo-pronto">
              <h2 id="titulo-pronto" className="fs-4 fw-bold mb-2">
                Vencen en los próximos 7 días
              </h2>
              {vencenPronto.length > 0 ? (
                <ul className="list-unstyled mb-0">
                  {vencenPronto.map((p) => (
                    <FilaPrestamo
                      key={p.id}
                      prestamo={p}
                      libro={buscarLibro(p.libroId)}
                      alumno={buscarAlumno(p.alumnoId)}
                    >
                      <Button variant="outline-dark" size="sm" onClick={() => manejarDevolucion(p)}>
                        Registrar devolución
                      </Button>
                    </FilaPrestamo>
                  ))}
                </ul>
              ) : (
                <p className="text-body-secondary">Ningún préstamo vence esta semana.</p>
              )}
            </section>
          </Col>

          <Col lg={5}>
            <section aria-labelledby="titulo-ranking">
              <h2 id="titulo-ranking" className="fs-4 fw-bold mb-2">
                Libros más pedidos
              </h2>
              <ol className="list-unstyled mb-0">
                {masPedidos.map((libro, i) => (
                  <li key={libro.id} className="d-flex align-items-center gap-3 py-2 border-bottom">
                    <span className="fw-bold text-body-secondary">{i + 1}</span>
                    <LomoCategoria categoria={libro.categoria} />
                    <div className="flex-grow-1">
                      <p className="fw-semibold mb-0">{libro.titulo}</p>
                      <p className="small text-body-secondary mb-0">{libro.autor}</p>
                    </div>
                    <span className="small fw-semibold text-nowrap">
                      {libro.veces} {libro.veces === 1 ? 'pedido' : 'pedidos'}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </Col>
        </Row>

      </Container>

      <ModalPrestamo
        show={mostrarModal}
        onHide={() => setMostrarModal(false)}
        alumnos={alumnos}
        libros={libros}
        onRegistrar={manejarPrestamoDirecto}
      />
    </>
  )
}

export default Panel
