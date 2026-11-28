import axios from 'axios'

// Las direcciones salen del archivo .env (nunca se escriben en los componentes)
const URL_API = import.meta.env.VITE_API_URL
const URL_TAPAS = import.meta.env.VITE_COVERS_URL

// Datos que le pedimos a Open Library de cada libro
const CAMPOS =
  'key,title,author_name,first_publish_year,number_of_pages_median,publisher,subject,cover_i,edition_count,isbn'

// Hace una búsqueda en Open Library y devuelve el primer resultado, o null si no encontró nada
const buscarPrimero = async (filtro) => {
  const respuesta = await axios.get(`${URL_API}/search.json`, {
    params: { ...filtro, limit: 1, fields: CAMPOS },
  })
  return respuesta.data.docs[0] || null
}

// Busca un libro del catálogo probando tres formas, una después de la otra.
// Si una encuentra el libro, ya no se hacen las siguientes. Si hay un error de conexión,
// Axios lo lanza y lo atrapa el try/catch del useEffect que llamó a esta función
export const buscarLibro = async (isbn, titulo, autor) => {
  // "Sears y Zemansky" -> "Sears" (Open Library busca mejor con un solo autor)
  const autorPrincipal = autor.split(' y ')[0]

  const porIsbn = await buscarPrimero({ isbn: isbn })
  if (porIsbn) return porIsbn

  const porTituloYAutor = await buscarPrimero({ title: titulo, author: autorPrincipal })
  if (porTituloYAutor) return porTituloYAutor

  return buscarPrimero({ q: `${titulo} ${autorPrincipal}` })
}

// Búsqueda libre (título, autor o tema) para incorporar libros nuevos al catálogo
export const buscarEnOpenLibrary = async (texto) => {
  const respuesta = await axios.get(`${URL_API}/search.json`, {
    params: { q: texto, limit: 12, fields: CAMPOS },
  })
  // Si la respuesta no trae la lista de libros, devolvemos una lista vacía
  return respuesta.data.docs || []
}

// Dirección de la imagen de la tapa ('M' mediana, 'L' grande). Si no hay tapa, devuelve null
export const urlTapa = (idTapa, tamanio) => {
  if (!idTapa) return null
  return `${URL_TAPAS}/b/id/${idTapa}-${tamanio}.jpg`
}

// Dirección de la página del libro en Open Library
export const urlObra = (clave) => {
  return `${URL_API}${clave}`
}
