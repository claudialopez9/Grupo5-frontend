import { useEffect, useState } from 'react'
import { Container, Row, Col, Form, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Swal from 'sweetalert2'

const Ingresar = ({ usuario, ingresar }) => {
  const [nombreUsuario, setNombreUsuario] = useState('')
  const [password, setPassword] = useState('')

  // Título de la pestaña del navegador
  useEffect(() => {
    document.title = 'Ingresar | BiblioFRT'
  }, [])

  const manejarEnvio = (event) => {
    event.preventDefault()
    const sesion = ingresar(nombreUsuario, password)

    if (!sesion) {
      Swal.fire({
        icon: 'error',
        title: 'No pudimos ingresar',
        text: 'El usuario o la contraseña no coinciden. Revisalos e intentá de nuevo.',
        confirmButtonText: 'Entendido',
      })
      return
    }

    Swal.fire({
      icon: 'success',
      title: `¡Hola, ${sesion.nombre}!`,
      text: 'Ingresaste a BiblioFRT.',
      confirmButtonText: 'Entendido',
    })
  }

  // Si ya hay alguien logueado, en lugar del formulario se muestra un botón para ir a su página
  if (usuario) {
    const esBibliotecario = usuario.rol === 'bibliotecario'
    return (
      <section className="bg-body-tertiary">
        <Container className="py-5">
          <h1 className="titulo-principal display-5 fw-bold mb-3">¡Hola, {usuario.nombre}!</h1>
          <p className="lead mb-4">Ya ingresaste a BiblioFRT.</p>
          <Button as={Link} to={esBibliotecario ? '/panel' : '/mi-biblioteca'} variant="dark" size="lg">
            {esBibliotecario ? 'Ir al panel' : 'Ir a Mi biblioteca'}
          </Button>
        </Container>
      </section>
    )
  }

  return (
    <section className="bg-body-tertiary">
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={8} lg={5}>
            <h1 className="titulo-principal display-5 fw-bold mb-3">Ingresar</h1>
            <p className="lead mb-4">Los alumnos ingresan con su número de legajo.</p>

            <Form onSubmit={manejarEnvio} className="bg-white border rounded-3 p-4">
              <Form.Group className="mb-3" controlId="usuario">
                <Form.Label className="fw-semibold">Usuario</Form.Label>
                <Form.Control
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="Tu número de legajo"
                  value={nombreUsuario}
                  onChange={(event) => setNombreUsuario(event.target.value)}
                />
              </Form.Group>

              <Form.Group className="mb-4" controlId="password">
                <Form.Label className="fw-semibold">Contraseña</Form.Label>
                <Form.Control
                  type="password"
                  required
                  minLength={4}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </Form.Group>

              <Button type="submit" variant="dark" size="lg" className="w-100">
                Ingresar
              </Button>
            </Form>

            <p className="mt-3 mb-0">
              ¿Todavía no tenés cuenta? <Link to="/registrarse">Registrate</Link>
            </p>
          </Col>
        </Row>
      </Container>
    </section>
  )
}

export default Ingresar
