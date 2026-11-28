import { useEffect, useState } from 'react'
import { Container, Row, Col, Form, Button, Spinner, Modal, Alert } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Swal from 'sweetalert2'
import TapaLibro from '../components/TapaLibro'
import { categorias } from '../data/categorias'
import { buscarEnOpenLibrary, urlTapa } from '../services/openLibrary'

const formularioVacio = { isbn: '', categoria: '', total: '1' }

// Elige un ISBN de 13 dígitos si hay; si no, el primero que tenga
const elegirIsbn = (libro) => {
  if (!libro.isbn) return ''
  return libro.isbn.find((isbn) => isbn.length === 13) || libro.isbn[0]
}

const AgregarLibro = ({ libros, agregarLibro }) => {
  const [texto, setTexto] = useState('')
  const [consulta, setConsulta] = useState('')
  const [resultados, setResultados] = useState([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [elegido, setElegido] = useState(null)
  const [formulario, setFormulario] = useState(formularioVacio)

  // Título de la pestaña del navegador
  useEffect(() => {
    document.title = 'Agregar libros | BiblioFRT'
  }, [])

  // Se ejecuta cada vez que cambia la consulta (cuando se toca "Buscar")
  useEffect(() => {
    if (consulta === '') return

    const obtenerResultados = async () => {
      try {
        const respuesta = await buscarEnOpenLibrary(consulta)
        setResultados(respuesta)
      } catch (errorSolicitud) {
        console.error('Error al buscar en Open Library:', errorSolicitud)
        setError('No pudimos buscar en Open Library. Intentá nuevamente más tarde.')
        Swal.fire({
          icon: 'error',
          title: 'No pudimos buscar en Open Library',
          text: 'Hubo un problema de conexión. Revisá tu internet e intentá de nuevo.',
          confirmButtonText: 'Entendido',
        })
      } finally {
        setCargando(false)
      }
    }

    obtenerResultados()
  }, [consulta])

  // ¿Alguno de los ISBN de este resultado ya está en nuestro catálogo?
  const yaEstaEnCatalogo = (libro) => {
    if (!libro.isbn) return false
    return libros.some((libroDelCatalogo) => libro.isbn.includes(libroDelCatalogo.isbn))
  }

  const manejarBusqueda = (event) => {
    event.preventDefault()
    const nuevaConsulta = texto.trim()
    if (nuevaConsulta === consulta) return

    setResultados([])
    setError('')
    setCargando(true)
    setConsulta(nuevaConsulta)
  }

  const abrirFormulario = (libro) => {
    setElegido(libro)
    setFormulario({ ...formularioVacio, isbn: elegirIsbn(libro) })
  }

  const cerrarFormulario = () => {
    setElegido(null)
    setFormulario(formularioVacio)
  }

  // Un solo manejador para todos los campos: usa el "name" del input
  const actualizarCampo = (event) => {
    setFormulario({ ...formulario, [event.target.name]: event.target.value })
  }

  const manejarAlta = (event) => {
    event.preventDefault()
    const resultado = agregarLibro({
      titulo: elegido.title,
      autor: elegido.author_name?.slice(0, 2).join(' y ') || 'Autor desconocido',
      isbn: formulario.isbn.trim(),
      categoria: formulario.categoria,
      total: Number(formulario.total),
    })

    if (!resultado.ok) {
      Swal.fire({
        icon: 'error',
        title: 'No se pudo agregar el libro',
        text: resultado.mensaje,
        confirmButtonText: 'Entendido',
      })
      return
    }

    cerrarFormulario()
    Swal.fire({
      icon: 'success',
      title: 'Libro agregado',
      text: `"${resultado.libro.titulo}" ya está en el catálogo con ${resultado.libro.total} ejemplares.`,
      confirmButtonText: 'Entendido',
    })
  }

  return (
    <>
      <section className="bg-body-tertiary">
        <Container className="py-5">
          <Link to="/panel" className="d-inline-block mb-4 fw-semibold">
            Volver al panel
          </Link>
          <h1 className="titulo-principal display-5 fw-bold mb-3">Agregar libros</h1>
          <p className="lead mb-4">Buscá en Open Library el libro que llegó a la biblioteca y sumalo al catálogo.</p>
          <Row>
            <Col md={8} lg={6}>
              <Form onSubmit={manejarBusqueda}>
                <Form.Group controlId="buscar-open-library">
                  <Form.Label className="fw-semibold">Título, autor o tema</Form.Label>
                  <div className="d-flex gap-2">
                    <Form.Control
                      type="search"
                      size="lg"
                      required
                      minLength={3}
                      placeholder="Ej.: algoritmos, Kernighan, redes"
                      className="border-2 border-dark rounded-3"
                      value={texto}
                      onChange={(event) => setTexto(event.target.value)}
                    />
                    <Button type="submit" variant="dark" size="lg">
                      Buscar
                    </Button>
                  </div>
                </Form.Group>
              </Form>
            </Col>
          </Row>
        </Container>
      </section>

      <Container className="py-5 mb-4">
        {consulta === '' && <p className="text-body-secondary">Escribí un título, autor o tema y tocá Buscar.</p>}

        {cargando && (
          <div className="d-flex align-items-center gap-2" role="status">
            <Spinner animation="border" size="sm" />
            <span>Buscando en Open Library...</span>
          </div>
        )}

        {!cargando && error && <Alert variant="danger">{error}</Alert>}

        {!cargando && !error && consulta !== '' && resultados.length === 0 && (
          <Alert variant="info">No encontramos libros para "{consulta}". Probá con otras palabras.</Alert>
        )}

        {!cargando && resultados.length > 0 && (
          <section aria-label="Resultados de Open Library">
            <p className="text-body-secondary mb-4">
              {resultados.length} resultados para "{consulta}"
            </p>
            <Row className="g-4">
              {resultados.map((libro) => {
                const tapa = urlTapa(libro.cover_i, 'M')
                const enCatalogo = yaEstaEnCatalogo(libro)
                return (
                  <Col key={libro.key} xs={6} md={4} lg={3}>
                    <article className="d-flex flex-column gap-2 h-100">
                      {tapa ? (
                        <img
                          src={tapa}
                          alt={`Tapa de ${libro.title}`}
                          loading="lazy"
                          className="proporcion-tapa object-fit-cover w-100 rounded-3 bg-body-secondary"
                        />
                      ) : (
                        <TapaLibro titulo={libro.title} />
                      )}
                      <h2 className="fs-6 fw-bold mb-0">{libro.title}</h2>
                      <p className="small text-body-secondary mb-0">
                        {libro.author_name?.slice(0, 2).join(', ') || 'Autor desconocido'}
                        {libro.first_publish_year ? `, ${libro.first_publish_year}` : ''}
                      </p>
                      <div className="mt-auto pt-2">
                        {enCatalogo ? (
                          <Button variant="outline-secondary" size="sm" className="w-100" disabled>
                            Ya está en el catálogo
                          </Button>
                        ) : (
                          <Button
                            variant="outline-dark"
                            size="sm"
                            className="w-100"
                            onClick={() => abrirFormulario(libro)}
                          >
                            Agregar al catálogo
                          </Button>
                        )}
                      </div>
                    </article>
                  </Col>
                )
              })}
            </Row>
          </section>
        )}
      </Container>

      <Modal show={elegido !== null} onHide={cerrarFormulario} centered enforceFocus={false}>
        {elegido && (
          <Form onSubmit={manejarAlta}>
            <Modal.Header closeButton>
              <Modal.Title as="h2" className="fs-4 fw-bold">
                Agregar al catálogo
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p className="fw-semibold mb-1">{elegido.title}</p>
              <p className="small text-body-secondary mb-4">
                {elegido.author_name?.slice(0, 2).join(' y ') || 'Autor desconocido'}
              </p>

              <Form.Group className="mb-3" controlId="alta-isbn">
                <Form.Label className="fw-semibold">ISBN</Form.Label>
                <Form.Control
                  type="text"
                  name="isbn"
                  required
                  pattern="[0-9]{10}|[0-9]{13}"
                  title="El ISBN tiene 10 o 13 números, sin guiones."
                  value={formulario.isbn}
                  onChange={actualizarCampo}
                />
                <Form.Text>10 o 13 números, sin guiones. Revisalo con el del libro físico.</Form.Text>
              </Form.Group>

              <Form.Group className="mb-3" controlId="alta-categoria">
                <Form.Label className="fw-semibold">Categoría</Form.Label>
                <Form.Select name="categoria" required value={formulario.categoria} onChange={actualizarCampo}>
                  <option value="">Elegí una categoría</option>
                  {categorias.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group controlId="alta-total">
                <Form.Label className="fw-semibold">Cantidad de ejemplares</Form.Label>
                <Form.Control
                  type="number"
                  name="total"
                  required
                  min={1}
                  max={20}
                  value={formulario.total}
                  onChange={actualizarCampo}
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="outline-secondary" onClick={cerrarFormulario}>
                Cancelar
              </Button>
              <Button type="submit" variant="dark">
                Agregar libro
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>
    </>
  )
}

export default AgregarLibro
