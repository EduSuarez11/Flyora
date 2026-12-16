import { IPeopleSelection } from '../../_shared_/models/IPeopleSelection';

export interface ISearchRoomForm {
  checkIn: Date | null;
  checkOut: Date | null;
  people: IPeopleSelection;
}
