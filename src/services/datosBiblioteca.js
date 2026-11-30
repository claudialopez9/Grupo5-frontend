import axios from 'axios'

export const cargarDatosIniciales = async () => {
  const respuestaLibros = await axios.get('/data/libros.json')
  const respuestaAlumnos = await axios.get('/data/alumnos.json')
  const respuestaPrestamos = await axios.get('/data/prestamos.json')
  const respuestaUsuarios = await axios.get('/data/usuarios.json')

  return {
    libros: respuestaLibros.data,
    alumnos: respuestaAlumnos.data,
    prestamos: respuestaPrestamos.data,
    usuarios: respuestaUsuarios.data,
  }
}
