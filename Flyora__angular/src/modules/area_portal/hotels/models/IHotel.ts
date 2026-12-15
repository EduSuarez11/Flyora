export interface IHotel {
  S2C?: string;
  accomodationTypeCode?: string;
  address: IAddress;
  boardCodes?: Array<string>;
  categoryCode: string;
  categoryGroupCode?: string;
  city: ICityName;
  code?: number;
  chainCode?: string;
  coordinates?: ICoordinates;
  countryCode: string;
  description: { content: string };
  destinationCode: string;
  email: string;
  facilities?: Array<IFacilities>;
  giataCode?: number;
  images: Array<IImage>;
  interestPoints?: Array<IInterestPoint>;
  lastUpdate?: string;
  name?: { content: string };
  license?: string;
  phone?: Array<IPhone>;
  postalCode?: string;
  ranking?: number;
  rooms?: Array<IRoom>;
  segmentCodes?: Array<string>;
  stateCode?: string;
  terminals?: Array<ITerminal>;
  wildCards?: Array<IWildCard>;
  zoneCode?: string;
  web?: string;
  floors?: Array<any>;
  yearBuilt?: number;
  yearRenovated?: number;

}

interface ICityName {
  content: string;
}

interface IAddress {
  content: string;
  street: string;
  _number: string;
}

interface ICoordinates {
  latitude: number;
  longitude: number;
}

export interface IImage {
  imageTypeCode: string;
  path: string;
  roomCode: string;
  roomType: string;
  characteristicCode: string;
  order: number;
  visualOrder: number;
}

interface IPhone {
  phoneNumber: string;
  phoneType: string;
}

interface IFacilities {
  facilityCode: number;
  facilityGroupCode: number;
  _number: number;
  order: number;
  voucher: boolean;
}

export interface IRoom {
  characteristicCode: string;
  isParentRoom: boolean;
  maxAdults: number;
  maxChildren: number;
  maxPax: number;
  minAdults: number;
  minPax: number;
  roomCode: string;
  roomType: string;
  roomFacilities: Array<IRoomFacilities>
  roomStays: Array<IRoomStays>
}

interface ITerminal {
  distance: number;
  terminalCode: string;
}

interface IWildCard {
  characteristicCode: string;
  hotelRoomDescription: { content: string };
  roomCode: string;
  roomType: string;
}

interface IInterestPoint {
  distance: string;
  facilityCode: number;
  facilityGroupCode: number;
  order: number;
  poiName: string;
}

interface IRoomFacilities {
  facilityCode: boolean,
  facilityGroupCode: number,
  indLogic: boolean,
  indFee: boolean,
  voucher: boolean
}

interface IRoomStays {
  stayType: string,
  order: string,
  description: string,
  roomStayFacilities: Array<{facilityCode: number, facilityGroupCode: number, number: number}>
}