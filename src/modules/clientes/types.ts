import type { RecordModel } from 'pocketbase'

export interface Contacto {
  area: string
  nombre: string
  telefono: string
  email: string
}

export interface Cliente extends RecordModel {
  // Identificación
  razon_social:    string
  nombre_fantasia: string
  cuit:            string
  tipo_iva:        string
  tipo_empresa:    string
  // Domicilio
  domicilio:       string
  localidad:       string
  codigo_postal:   string
  lat:             string
  lng:             string
  // Contrato
  fecha_inicio:    string
  ultima_venta:    string
  condicion_pago:  string
  // Contactos y notas
  contactos:       Contacto[]
  observaciones:   string
}

export interface Localizacion extends RecordModel {
  cliente: string
  nombre: string
  direccion: string
  lat: string
  lng: string
  referencia: string
  activa: boolean
  expand?: { cliente: Cliente }
}
