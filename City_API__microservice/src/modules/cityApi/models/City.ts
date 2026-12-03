import { ObjectId } from 'mongodb';

export interface ICity {
    _id?: string | undefined;
    city?: string | undefined;
    city_ascii?: string | undefined;
    lat?: number | undefined;
    lng?: number | undefined;
    country?: string | undefined;
    iso2?: string | undefined;
    iso3?: string | undefined;
    admin_name?: string | undefined;
    capital?: string | undefined;
    population?: number | undefined;
    id?: number | undefined;
}

export class City {
    _id: string;
    city: string;
    city_ascii: string;
    lat: number;
    lng: number;
    country: string;
    iso2: string;
    iso3: string;
    admin_name: string;
    capital: string;
    population: number;
    id: number;

    constructor(datosCity: ICity) {
        const { _id, city, city_ascii, lat, lng, country, iso2, iso3, admin_name, capital, population, id } = datosCity;
        this._id = _id || new ObjectId().toString();
        this.city = String(city || '').trim();
        this.city_ascii = String(city_ascii || '').trim();
        this.lat = Number(lat || 0);
        this.lng = Number(lng || 0);
        this.country = String(country || '').trim();
        this.iso2 = String(iso2 || '').trim();
        this.iso3 = String(iso3 || '').trim();
        this.admin_name = String(admin_name || '').trim();
        this.capital = String(capital || '').trim();
        this.population = Number(population || 0);
        this.id = Number(id || 0);
    }

    static fromPrimitives(datosCity: ICity): City {
        return new City(datosCity);
    }

    toPrimitives() {
        return {
            _id: this._id,
            city: this.city,
            city_ascii: this.city_ascii,
            lat: this.lat,
            lng: this.lng,
            country: this.country,
            iso2: this.iso2,
            iso3: this.iso3,
            admin_name: this.admin_name,
            capital: this.capital,
            population: this.population,
            id: this.id
        };
    }
}
