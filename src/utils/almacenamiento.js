// Lectura y guardado en localStorage (los datos quedan en este navegador hasta que haya backend)

export const CLAVE_REGISTROS = 'bibliofrt-registros'
export const CLAVE_PRESTAMOS = 'bibliofrt-prestamos'
export const CLAVE_LIBROS = 'bibliofrt-libros'
export const CLAVE_SESION = 'bibliofrt-sesion'

// Lee algo guardado, o devuelve null si no hay nada
export const leerGuardado = (clave) => {
  const guardado = localStorage.getItem(clave)
  if (!guardado) return null
  return JSON.parse(guardado)
}

// Guarda cualquier dato convertido a texto
export const guardar = (clave, valor) => {
  localStorage.setItem(clave, JSON.stringify(valor))
}

export const borrar = (clave) => {
  localStorage.removeItem(clave)
}

// Alumnos y usuarios que se registraron desde la página
export const leerRegistros = () => {
  return leerGuardado(CLAVE_REGISTROS) || { alumnos: [], usuarios: [] }
}
