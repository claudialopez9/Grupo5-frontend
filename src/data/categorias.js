export const categorias = ['Programación', 'Ingeniería', 'Matemática', 'Bases de datos', 'Sistemas', 'Física']

const coloresCategoria = {
  Programación: '#3451C7',
  Ingeniería: '#B8480B',
  Matemática: '#0E7C62',
  'Bases de datos': '#6E45B5',
  Sistemas: '#17708D',
  Física: '#B03A61',
}

export const colorDeCategoria = (categoria) => {
  return coloresCategoria[categoria] || '#3A3C42'
}
