import { useEffect, useState } from 'react'
import { Container, Row, Col, Spinner, Badge, Alert, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Swal from 'sweetalert2'
import TapaLibro from '../components/TapaLibro'
import { buscarLibro, urlTapa, urlObra } from '../services/openLibrary'

const LibroDetalle = ({ libro }) => {
  const [info, setInfo] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // Título de la pestaña del navegador
  useEffect(() => {
    document.title = libro ? `${libro.titulo} | BiblioFRT` : 'Libro no encontrado | BiblioFRT'
  }, [libro])

  // Pide a Open Library más datos del libro elegido
  useEffect(() => {
    if (!libro) return

    const obtenerDatosExtra = async () => {
      try {
        const respuesta = await buscarLibro(libro.isbn, libro.titulo, libro.autor)
        setInfo(respuesta)
      } catch (errorSolicitud) {
        console.error('Error al cargar los datos del libro:', errorSolicitud)
        setError('No pudimos traer los datos de Open Library. Intentá nuevamente más tarde.')
        Swal.fire({
          icon: 'error',
          title: 'No pudimos traer más datos del libro',
          text: 'Hubo un problema al conectarnos con Open Library. Revisá tu conexión e intentá de nuevo.',
          confirmButtonText: 'Entendido',
        })
      } finally {
        setCargando(false)
      }
    }

    obtenerDatosExtra()
  }, [libro])

  // Si se recargó la página o se entró directo, todavía no hay un libro elegido
  if (!libro) {
    return (
      <Container className="py-5">
        <h1 className="titulo-principal display-5 fw-bold mb-3">Elegí un libro del catálogo</h1>
        <p className="lead mb-4">Para ver el detalle de un libro, buscalo en el catálogo y tocá "Ver detalle".</p>
        <Button as={Link} to="/catalogo" variant="dark" size="lg">
          Ir al catálogo
        </Button>
      </Container>
    )
  }

  const hayDisponibles = libro.disponibles > 0
  const tapa = info ? urlTapa(info.cover_i, 'L') : null

  return (
    <>
      <section className="bg-body-tertiary">
        <Container className="py-5">
          <Link to="/catalogo" className="d-inline-block mb-4 fw-semibold">
            Volver al catálogo
          </Link>
          <Row className="g-4 g-lg-5 align-items-center">
            <Col xs={8} sm={5} md={4} lg={3}>
              {tapa ? (
                <img
                  src={tapa}
                  alt={`Tapa de ${libro.titulo}`}
                  className="proporcion-tapa object-fit-cover w-100 rounded-3 shadow-sm"
                />
              ) : (
                <TapaLibro titulo={libro.titulo} categoria={libro.categoria} />
              )}
            </Col>
            <Col md={8} lg={9}>
              <h1 className="titulo-principal display-5 fw-bold mb-2">{libro.titulo}</h1>
              <p className="lead mb-4">{libro.autor}</p>
              <p className={`fw-bold mb-1 ${hayDisponibles ? 'text-success' : 'text-danger'}`}>
                {hayDisponibles
                  ? `${libro.disponibles} de ${libro.total} ejemplares disponibles`
                  : `Prestados los ${libro.total} ejemplares`}
              </p>
              <p className="text-body-secondary mb-0">
                Categoría: {libro.categoria}. ISBN {libro.isbn}
              </p>
            </Col>
          </Row>
        </Container>
      </section>

      <Container className="py-5 mb-4">
        <Row>
          <Col lg={8}>
            <h2 className="fs-3 fw-bold mb-3">Más datos del libro</h2>

            {cargando && (
              <div className="d-flex align-items-center gap-2" role="status">
                <Spinner animation="border" size="sm" />
                <span>Buscando datos en Open Library...</span>
              </div>
            )}

            {!cargando && error && <Alert variant="danger">{error}</Alert>}

            {!cargando && !error && !info && (
              <Alert variant="info">Open Library no tiene más información sobre este libro.</Alert>
            )}

            {!cargando && !error && info && (
              <>
                <p className="mb-2">
                  <strong>Primera edición:</strong> {info.first_publish_year || 'No disponible'}
                </p>
                <p className="mb-2">
                  <strong>Páginas:</strong> {info.number_of_pages_median || 'No disponible'}
                </p>
                <p className="mb-2">
                  <strong>Editoriales:</strong> {info.publisher?.slice(0, 3).join(', ') || 'No disponible'}
                </p>
                <p className="mb-4">
                  <strong>Ediciones registradas:</strong> {info.edition_count || 'No disponible'}
                </p>

                {info.subject && (
                  <div className="mb-4">
                    <h3 className="fs-6 fw-bold mb-2">Temas</h3>
                    <div className="d-flex flex-wrap gap-2">
                      {info.subject.slice(0, 8).map((tema) => (
                        <Badge key={tema} pill bg="secondary-subtle" text="secondary-emphasis">
                          {tema}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <p className="small text-body-secondary mb-0">
                  Datos de{' '}
                  <a href={urlObra(info.key)} target="_blank" rel="noopener noreferrer">
                    Open Library
                  </a>
                  . Pueden corresponder a otra edición del mismo libro.
                </p>
              </>
            )}
          </Col>
        </Row>
      </Container>
    </>
  )
}

export default LibroDetalle
