import { Container, Alert, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'

// Muestra la página solo si hay alguien logueado con el rol pedido.
// Si no, muestra un aviso con un botón para ir a donde corresponde
const RutaProtegida = ({ usuario, rol, children }) => {
  if (!usuario) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <p className="mb-3">Para ver esta página tenés que ingresar.</p>
          <Button as={Link} to="/ingresar" variant="dark">
            Ingresar
          </Button>
        </Alert>
      </Container>
    )
  }

  if (usuario.rol !== rol) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <p className="mb-3">Esta página no está disponible para tu usuario.</p>
          <Button as={Link} to="/" variant="dark">
            Volver al inicio
          </Button>
        </Alert>
      </Container>
    )
  }

  return children
}

export default RutaProtegida
