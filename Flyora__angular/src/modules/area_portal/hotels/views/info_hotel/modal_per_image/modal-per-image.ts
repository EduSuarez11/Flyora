import { Component, input, output } from '@angular/core';
import { IImage } from '../../../models/IHotel';
import { environment } from '../../../../../../environments/environment.development';

@Component({
  imports: [],
  selector: 'app-modal-per-image',
  styleUrl: './modal-per-image.css',
  templateUrl: './modal-per-image.html',
})
export class ModalPerImage {
  image = input<IImage>();
  position=input<number>();
  close = output<void>();

  url_image_hotelbeds: string = environment.URL_IMAGE_HOTELBEDS;
}
