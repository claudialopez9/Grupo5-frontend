import { useEffect, useState } from 'react'
import { Container, Row, Col, Form, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Swal from 'sweetalert2'
import LibroCard from '../components/LibroCard'
import { categorias } from '../data/categorias'

const Catalogo = ({ libros, prestamos, usuario, solicitarPrestamo, elegirLibro }) => {
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('Todas')

  // Título de la pestaña del navegador
  useEffect(() => {
    document.title = 'Catálogo de libros | BiblioFRT'
  }, [])

  const esAlumno = usuario?.rol === 'alumno'

  // Botones de categoría: "Todas" y después cada categoría
  const botonesCategoria = ['Todas', ...categorias]

  const texto = busqueda.trim().toLowerCase()

  const librosFiltrados = libros.filter((libro) => {
    const coincideCategoria = categoria === 'Todas' || libro.categoria === categoria
    const coincideTexto = `${libro.titulo} ${libro.autor} ${libro.isbn}`.toLowerCase().includes(texto)
    return coincideCategoria && coincideTexto
  })

  const verTodo = () => {
    setBusqueda('')
    setCategoria('Todas')
  }

  // ¿El alumno ya pidió o tiene este libro?
  const yaLoPidio = (libroId) => {
    return prestamos.some((p) => p.alumnoId === usuario.alumnoId && p.libroId === libroId && p.estado !== 'Devuelto')
  }

  const manejarSolicitud = async (libro) => {
    // await espera a que la persona toque un botón del cartel
    const respuesta = await Swal.fire({
      icon: 'question',
      title: '¿Pedir este libro?',
      text: `Te reservamos un ejemplar de "${libro.titulo}" para que lo retires en la biblioteca.`,
      showCancelButton: true,
      confirmButtonText: 'Pedir libro',
      cancelButtonText: 'Volver',
    })
    if (!respuesta.isConfirmed) return

    const resultado = solicitarPrestamo(usuario.alumnoId, libro.id)
    if (resultado.ok) {
      Swal.fire({
        icon: 'success',
        title: 'Te reservamos el libro',
        text: 'Pasá a retirarlo por la biblioteca. Lo vas a ver en Mi biblioteca, en "Para retirar".',
        confirmButtonText: 'Entendido',
      })
    } else {
      Swal.fire({
        icon: 'error',
        title: 'No pudimos reservar el libro',
        text: resultado.mensaje,
        confirmButtonText: 'Entendido',
      })
    }
  }

  // Qué botón lleva cada libro según quién está mirando
  const botonDelLibro = (libro) => {
    if (!usuario) {
      return (
        <Button as={Link} to="/ingresar" variant="outline-dark" className="w-100">
          Ingresá para pedirlo
        </Button>
      )
    }
    if (!esAlumno) return null
    if (yaLoPidio(libro.id)) {
      return (
        <Button variant="outline-secondary" className="w-100" disabled>
          Ya lo pediste
        </Button>
      )
    }
    if (libro.disponibles === 0) {
      return (
        <Button variant="outline-secondary" className="w-100" disabled>
          Sin ejemplares
        </Button>
      )
    }
    return (
      <Button variant="dark" className="w-100" onClick={() => manejarSolicitud(libro)}>
        Pedir prestado
      </Button>
    )
  }

  return (
    <>
      <section className="bg-body-tertiary" aria-label="Buscar">
        <Container className="py-5">
          <h1 className="titulo-principal display-5 fw-bold mb-4">¿Qué libro estás buscando?</h1>

          <Row>
            <Col md={8} lg={6}>
              <Form.Group controlId="buscar" className="mb-3">
                <Form.Label className="fw-semibold">Buscá por título, autor o ISBN</Form.Label>
                <Form.Control
                  type="search"
                  size="lg"
                  className="border-2 border-dark rounded-3"
                  placeholder="Ej.: Tanenbaum"
                  value={busqueda}
                  onChange={(event) => setBusqueda(event.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          <div className="d-flex flex-wrap gap-2" role="group" aria-label="Categorías">
            {botonesCategoria.map((cat) => (
              <Button
                key={cat}
                variant={cat === categoria ? 'dark' : 'outline-secondary'}
                className="rounded-pill px-3"
                aria-pressed={cat === categoria}
                onClick={() => setCategoria(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-4 mb-5">
        <p className="text-body-secondary mb-4">
          Mostrando {librosFiltrados.length} de {libros.length} títulos
        </p>

        {librosFiltrados.length > 0 ? (
          <section aria-label="Libros">
            <Row className="g-4">
              {librosFiltrados.map((libro) => (
                <Col key={libro.id} xs={12} sm={6} md={4} lg={3}>
                  <LibroCard
                    id={libro.id}
                    titulo={libro.titulo}
                    autor={libro.autor}
                    isbn={libro.isbn}
                    categoria={libro.categoria}
                    disponibles={libro.disponibles}
                    total={libro.total}
                    elegirLibro={elegirLibro}
                  >
                    {botonDelLibro(libro)}
                  </LibroCard>
                </Col>
              ))}
            </Row>
          </section>
        ) : (
          <div className="py-4">
            <h2 className="fw-bold">No encontramos ese libro</h2>
            <p className="text-body-secondary">
              Revisá cómo escribiste el título o el autor, o buscá en todas las categorías.
            </p>
            <Button variant="dark" size="lg" onClick={verTodo}>
              Ver todo el catálogo
            </Button>
          </div>
        )}
      </Container>
    </>
  )
}

export default Catalogo
