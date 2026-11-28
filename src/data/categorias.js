// Categorías de los libros de la biblioteca
export const categorias = ['Programación', 'Ingeniería', 'Matemática', 'Bases de datos', 'Sistemas', 'Física']

// Color de cada categoría (tapas, lomos y franjas de color)
const coloresCategoria = {
  Programación: '#3451C7',
  Ingeniería: '#B8480B',
  Matemática: '#0E7C62',
  'Bases de datos': '#6E45B5',
  Sistemas: '#17708D',
  Física: '#B03A61',
}

// Devuelve el color de una categoría, o un gris si no la conoce (por ejemplo, libros de Open Library)
export const colorDeCategoria = (categoria) => {
  return coloresCategoria[categoria] || '#3A3C42'
}
