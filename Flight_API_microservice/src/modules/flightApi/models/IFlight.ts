interface ICountry {
    codigo: string;
    nombre: string;
}

interface IAirport {
    nombre: string;
    id: string;
    ciudad: string;
    pais: ICountry;
    hora: number;
}

interface IAirline {
    nombre: string;
    iataCode: string;
    icaoCode: string;
}

interface IFlightLeg {
    aeropuerto_salida: IAirport;
    aeropuerto_llegada: IAirport;
    duracion: number;
    avion: string;
    aerolinea: IAirline;
    clase_viaje: string;
    extensiones: string[];
}

interface IScale {
    duracion: number;
    nombre: string;
    id: string;
}

interface IFlightImage {
    url: string;
    codigoImagen: string;
    visualOrder: number;
}

export interface IFlight {
    _id?: string;
    vuelos: IFlightLeg[];
    escalas: IScale[];
    duracion_total: number;
    imagen: IFlightImage;
    precio: number;
    moneda: string;
    numero_escalas: number;
    fechaCompraTicket?: number;
    tipo: string;
}
