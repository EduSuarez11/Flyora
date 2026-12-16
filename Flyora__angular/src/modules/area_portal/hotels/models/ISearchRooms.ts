import { IPeopleSelection } from "../../_shared_/models/IPeopleSelection";

export interface ISearchRooms {
    checkIn: Date | null;
    checkOut: Date | null;
    selectedPeople: IPeopleSelection | null
}