interface ILevel {
    nivel: number;
    caracteristicas: {
        objetivo: string;
        puntosOtorgados: number;
    };
    valorNecesario: number;
}

export interface IAchievements {
    _id?: string;
    codigo: string;
    titulo: string;
    descripcion: string;
    categoria: string;
    orden: number;
    activo: boolean;
    imagen: string;
    calidad: string;
    condicion?: object;
    niveles: ILevel[];
}
