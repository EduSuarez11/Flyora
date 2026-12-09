import { ObjectId } from 'mongodb';

export interface ICountry {
    _id?: string | undefined;
    nameES?: string | undefined;
    nameEN?: string | undefined;
    iso2?: string | undefined;
    iso3?: string | undefined;
    phoneCode?: string | undefined;
}

export class Country {
    _id: string;
    nameES: string;
    nameEN: string;
    iso2: string;
    iso3: string;
    phoneCode: string;

    constructor(datosCountry: ICountry) {
        const { _id, nameES, nameEN, iso2, iso3, phoneCode } = datosCountry;
        this._id = _id || new ObjectId().toString();
        this.nameES = String(nameES || '').trim();
        this.nameEN = String(nameEN || '').trim();
        this.iso2 = String(iso2 || '').trim();
        this.iso3 = String(iso3 || '').trim();
        this.phoneCode = String(phoneCode || '').trim();
    }

    static fromPrimitives(datosCountry: ICountry): Country {
        return new Country(datosCountry);
    }

    toPrimitives() {
        return {
            _id: this._id,
            nameES: this.nameES,
            nameEN: this.nameEN,
            iso2: this.iso2,
            iso3: this.iso3,
            phoneCode: this.phoneCode
        };
    }
}
