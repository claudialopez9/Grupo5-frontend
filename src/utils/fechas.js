const aTextoFecha = (fecha) => {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

export const fechaHoy = () => {
  return aTextoFecha(new Date())
}

export const sumarDias = (fecha, cantidad) => {
  const resultado = new Date(`${fecha}T00:00:00`)
  resultado.setDate(resultado.getDate() + cantidad)
  return aTextoFecha(resultado)
}

export const formatearFecha = (fecha) => {
  if (!fecha) return '—'
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}/${mes}/${anio}`
}

export const diasHasta = (fecha) => {
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const destino = new Date(`${fecha}T00:00:00`)
  return Math.round((destino - hoy) / (1000 * 60 * 60 * 24))
}

export const estaEnPoder = (prestamo) => {
  return prestamo.estado === 'Activo' || prestamo.estado === 'Vencido'
}

export const estaVencido = (prestamo) => {
  if (!estaEnPoder(prestamo)) return false
  return prestamo.estado === 'Vencido' || diasHasta(prestamo.fechaDevolucion) < 0
}

export const estadoActual = (prestamo) => {
  return estaVencido(prestamo) ? 'Vencido' : prestamo.estado
}

export const detalleEstado = (prestamo) => {
  if (prestamo.estado === 'Devuelto') return ''
  if (prestamo.estado === 'Pendiente') return 'Listo para retirar en la biblioteca'
  const dias = diasHasta(prestamo.fechaDevolucion)
  if (estaVencido(prestamo)) {
    const demora = Math.abs(dias)
    return demora === 1 ? '1 día de demora' : `${demora} días de demora`
  }
  if (dias === 0) return 'Vence hoy'
  if (dias === 1) return 'Vence mañana'
  return `Vence en ${dias} días`
}
