export const CLAVE_REGISTROS = 'bibliofrt-registros'
export const CLAVE_PRESTAMOS = 'bibliofrt-prestamos'
export const CLAVE_LIBROS = 'bibliofrt-libros'
export const CLAVE_SESION = 'bibliofrt-sesion'

export const leerGuardado = (clave) => {
  const guardado = localStorage.getItem(clave)
  if (!guardado) return null
  return JSON.parse(guardado)
}

export const guardar = (clave, valor) => {
  localStorage.setItem(clave, JSON.stringify(valor))
}

export const borrar = (clave) => {
  localStorage.removeItem(clave)
}

export const leerRegistros = () => {
  return leerGuardado(CLAVE_REGISTROS) || { alumnos: [], usuarios: [] }
}
