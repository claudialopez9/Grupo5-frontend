import axios from 'axios'

const URL_API = import.meta.env.VITE_API_URL
const URL_TAPAS = import.meta.env.VITE_COVERS_URL

const CAMPOS =
  'key,title,author_name,first_publish_year,number_of_pages_median,publisher,subject,cover_i,edition_count,isbn'

const buscarPrimero = async (filtro) => {
  const respuesta = await axios.get(`${URL_API}/search.json`, {
    params: { ...filtro, limit: 1, fields: CAMPOS },
  })
  return respuesta.data.docs[0] || null
}

export const buscarLibro = async (isbn, titulo, autor) => {
  const autorPrincipal = autor.split(' y ')[0]

  const porIsbn = await buscarPrimero({ isbn: isbn })
  if (porIsbn) return porIsbn

  const porTituloYAutor = await buscarPrimero({ title: titulo, author: autorPrincipal })
  if (porTituloYAutor) return porTituloYAutor

  return buscarPrimero({ q: `${titulo} ${autorPrincipal}` })
}

export const buscarEnOpenLibrary = async (texto) => {
  const respuesta = await axios.get(`${URL_API}/search.json`, {
    params: { q: texto, limit: 12, fields: CAMPOS },
  })
  return respuesta.data.docs || []
}

export const urlTapa = (idTapa, tamanio) => {
  if (!idTapa) return null
  return `${URL_TAPAS}/b/id/${idTapa}-${tamanio}.jpg`
}

export const urlObra = (clave) => {
  return `${URL_API}${clave}`
}
