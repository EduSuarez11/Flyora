export interface IRoomData {
    code: string;
    name: string;
    rates: IRate[];
}

interface IRate {
    rateKey: string;
    rateClass: string;
    rateType: string;
    net: string;
    discount: string;
    discountPCT: string;
    sellingRate: string;
    allotment: number;
    rateCommentsId: string;
    paymentType: string;
    packaging: boolean;
    boardCode: string;
    boardName: string;
    cancellationPolicies: ICancellationPolicy[];
    taxes: ITaxes;
    rooms: number;
    adults: number;
    children: number;
    offers: IOffer[];
}

interface ICancellationPolicy {
    amount: string;
    from: string;
}

interface ITaxes {
    taxes: ITax[];
    allIncluded: boolean;
    taxScheme: string;
}

interface ITax {
    included: boolean;
    amount: string;
    currency: string;
    type: string;
    subType: string;
    percent?: string;
    clientAmount?: string;
    clientCurrency?: string;
}

interface IOffer {
    code: string;
    name: string;
    amount: string;
}